import { MealWhereInput } from "../../../generated/prisma/models"
import { prisma } from "../../lib/prisma"
import { CreateMealInput, UpdateMealInput } from "./meal.type"

const createMeal = async (
    userId: string,
    data: CreateMealInput
) => {
    const profile = await prisma.providerProfile.findUnique({
        where: { userId },
        select: { id: true },
    })

    if (!profile) {
        throw new Error("Provider profile not found. Please complete your profile.")
    }

    const result = await prisma.meal.create({
        data: {
            ...data,
            providerId: profile.id
        },
        include: {
            category: { select: { id: true, name: true } },
        },
    })
    return result;
}


const getAllMeals = async ({
    search,
    categoryId,
    providerId,
    cuisine,
    dietaryType,
    minPrice,
    maxPrice,
    isAvailable,
    page,
    limit,
    skip,
    sortBy,
    sortOrder
}: {
    search?: string | undefined,
    categoryId?: string
    providerId?: string
    cuisine?: string
    dietaryType?: string
    minPrice?: number
    maxPrice?: number
    isAvailable?: boolean | undefined,
    page: number,
    limit: number,
    skip: number,
    sortBy: string,
    sortOrder: string
}) => {
    const andConditions: MealWhereInput[] = [
        {
            provider: {
                user: { status: "ACTIVE" },
            },
        },
    ]

    if (search) {
        andConditions.push({
            OR: [
                {
                    name: {
                        contains: search as string,
                        mode: "insensitive"
                    }
                },
                {
                    description: {
                        contains: search as string,
                        mode: "insensitive"
                    }
                },
            ]
        })
    }

    if (categoryId) {
        andConditions.push({ categoryId })
    }

    if (providerId) {
        andConditions.push({ providerId })
    }

    if (cuisine) {
        andConditions.push({
            cuisine: { equals: cuisine, mode: "insensitive" },
        })
    }

    if (dietaryType) {
        andConditions.push({
            dietaryType: { equals: dietaryType, mode: "insensitive" },
        })
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
        andConditions.push({
            price: {
                ...(minPrice !== undefined && { gte: minPrice }),
                ...(maxPrice !== undefined && { lte: maxPrice }),
            },
        })
    }

    if (typeof isAvailable === 'boolean') {
        andConditions.push({ isAvailable })
    } else {
        andConditions.push({ isAvailable: true })
    }


    const [data, total] = await prisma.$transaction([
        prisma.meal.findMany({
            take: limit,
            skip,
            where: { AND: andConditions },
            orderBy: { [sortBy]: sortOrder },
            include: {
                category: { select: { id: true, name: true } },
                provider: {
                    select: {
                        id: true,
                        restaurantName: true,
                        logo: true,
                        address: true,
                    },
                },
                _count: { select: { reviews: true } },
                reviews: { select: { rating: true } },
            },
        }),
        prisma.meal.count({ where: { AND: andConditions } }),
    ]);

    const mealsWithRating = data.map((meal) => {
        const reviews = meal.reviews || [];
        const averageRating =
            reviews.length > 0
                ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
                : 0;

        const { reviews: _reviews, ...rest } = meal;

        return {
            ...rest,
            rating: Number(averageRating.toFixed(1)),
            reviewCount: meal._count.reviews,
        };
    });

    return {
        data: mealsWithRating,
        meta: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        },
    };
}

const getMealById = async (mealId: string) => {
    const result = await prisma.meal.findUnique({
        where: { id: mealId },
        include: {
            category: { select: { id: true, name: true } },
            provider: {
                select: {
                    id: true,
                    restaurantName: true,
                    logo: true,
                    address: true,
                },
            },
        },
    })
    return result
}

const updateMeal = async (
    userId: string,
    mealId: string,
    data: UpdateMealInput
) => {
    //  Profile
    const profile = await prisma.providerProfile.findUnique({
        where: { userId },
        select: { id: true },
    })
    if (!profile) throw new Error("Provider profile not found")

    //  Ownership check
    const meal = await prisma.meal.findUnique({
        where: { id: mealId },
        select: { providerId: true },
    })
    if (!meal) throw new Error("Meal not found")
    if (meal.providerId !== profile.id) {
        throw new Error("You don't have permission to update this meal")
    }

    const result = await prisma.meal.update({
        where: { id: mealId },
        data,
        include: {
            category: { select: { id: true, name: true } },
        },
    })
    return result
}

const deleteMeal = async (
    userId: string,
    mealId: string
) => {
    // Profile fetch
    const profile = await prisma.providerProfile.findUnique({
        where: { userId },
        select: { id: true },
    })
    if (!profile) throw new Error("Provider profile not found")


    //  Meal ownership check
    const meal = await prisma.meal.findUnique({
        where: { id: mealId },
        select: { providerId: true },
    })
    if (!meal) throw new Error("Meal not found")
    if (meal.providerId !== profile.id) {
        throw new Error("You don't have permission to delete this meal")
    }

    // soft delete
    const result = await prisma.meal.update({
        where: { id: mealId },
        data: { isAvailable: false },
    })

    return result
}

const getProviderMeals = async (userId: string) => {
    const profile = await prisma.providerProfile.findUnique({
        where: { userId },
        select: { id: true },
    });

    if (!profile) {
        throw new Error("Provider profile not found. Please complete your profile.");
    }

    return prisma.meal.findMany({
        where: { providerId: profile.id },
        include: {
            category: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: "desc" },
    });
};

export const mealService = {
    createMeal,
    getAllMeals,
    getMealById,
    getProviderMeals,
    updateMeal,
    deleteMeal
}