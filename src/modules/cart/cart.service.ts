import { prisma } from "../../lib/prisma";
import { CreateCartInput, UpdateCartInput } from "./cart.type";

const addToCart = async (
    userId: string,
    data: CreateCartInput
) => {
    const meal = await prisma.meal.findUnique({
        where: { id: data.mealId },
        select: {
            id: true,
            isAvailable: true,
            provider: {
                select: {
                    user: { select: { status: true } },
                },
            },
        },
    })

    if (!meal) throw new Error("Meal not found")
    if (!meal.isAvailable) throw new Error("Meal is not available")
    if (meal.provider.user.status === "SUSPENDED") {
        throw new Error("This restaurant is currently unavailable")
    }

    const quantity = data.quantity ?? 1

    const result = await prisma.cartItem.upsert({
        where: {
            userId_mealId: {
                userId,
                mealId: data.mealId,
            },
        },
        create: {
            userId,
            mealId: data.mealId,
            quantity,
        },
        update: {
            quantity: { increment: quantity },
        },
        include: {
            meal: { select: { id: true, name: true } },
        },
    })
    return result;
}

const getCart = async ({
    userId,
    page,
    limit,
    skip,
    sortBy,
    sortOrder
}: {
    userId: string,
    page: number,
    limit: number,
    skip: number,
    sortBy: string,
    sortOrder: string
}) => {

    const [data, total] = await prisma.$transaction([
        prisma.cartItem.findMany({
            take: limit,
            skip,
            where: {
                userId
            },
            orderBy: {
                [sortBy]: sortOrder
            },
            include: {
                meal: {
                    select:
                    {
                        id: true,
                        name: true,
                        price: true,
                        image: true,
                        isAvailable: true,
                        providerId: true,
                        provider: {
                            select: {
                                id: true,
                                restaurantName: true,
                                logo: true,
                            },
                        },
                    }
                },
            },
        }),
        prisma.cartItem.count({
            where: {
                userId
            },
        })
    ])

    return {
        data,
        meta: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        }
    }
}

const updateCartItem = async (
    userId: string,
    cartItemId: string,
    data: UpdateCartInput
) => {
    const item = await prisma.cartItem.findUnique({
        where: { id: cartItemId },
        select: { userId: true },
    })
    if (!item || item.userId !== userId) {
        throw new Error("Cart item not found or permission denied")
    }

    const result = await prisma.cartItem.update({
        where: { id: cartItemId },
        data
    })
    return result
}

const removeCartItem = async (cartItemId: string, userId: string) => {

    const cart = await prisma.cartItem.findUnique({
        where: { id: cartItemId },
        select: { userId: true },
    })
    if (!cart || cart.userId !== userId) {
        throw new Error("Cart item not found or permission denied")
    }

    const result = await prisma.cartItem.delete({
        where: { id: cartItemId }
    })

    return result
}


export const cartServices = {
    addToCart,
    getCart,
    updateCartItem,
    removeCartItem
}
