import { ProviderProfileWhereInput } from "../../../generated/prisma/models"
import { prisma } from "../../lib/prisma"
import { UpdateProviderProfileInput } from "./provider.type"

const getAllProviders = async ({
    search,
    page,
    limit,
    skip,
    sortBy,
    sortOrder
}: {
    search?: string | undefined,
    page: number,
    limit: number,
    skip: number,
    sortBy: string,
    sortOrder: string
}) => {
    const andConditions: ProviderProfileWhereInput[] = [
        {
            user: {
                status: "ACTIVE",
            },
        },
    ]

    if (search) {
        andConditions.push({
            OR: [
                {
                    restaurantName: {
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
                {
                    address: {
                        contains: search as string,
                        mode: "insensitive"
                    }
                },
            ]
        })
    }


    const [data, total] = await prisma.$transaction([
        prisma.providerProfile.findMany({
            take: limit,
            skip,
            where: {
                AND: andConditions
            },
            orderBy: {
                [sortBy]: sortOrder
            },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        image: true,
                    },
                },
                _count: {
                    select: { meals: true },
                },
            },
        }),
        prisma.providerProfile.count({
            where: {
                AND: andConditions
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


const getProviderById = async (providerId: string) => {
    const result = await prisma.providerProfile.findUnique({
        where: { id: providerId },
        include: {
            user: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    image: true,
                    status: true,
                },
            },
            meals: {
                where: { isAvailable: true },
                include: {
                    category: {
                        select: { id: true, name: true },
                    },
                    _count: {
                        select: { reviews: true },
                    },
                    reviews: {
                        select: { rating: true },
                    },
                },
                orderBy: { createdAt: "desc" },
            },
            _count: {
                select: { meals: true },
            },
        },
    })
    return result
}

// provider profile get by id
const getProviderProfile = async (userId: string) => {
    const result = await prisma.providerProfile.findUnique({
        where: { userId },
        include: {
            user: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    image: true,
                    status: true,   // for suspended check
                },
            },
            _count: {
                select: { meals: true },
            },
        },
    })
    return result
}

const updateProviderProfile = async (
    userId: string,
    data: UpdateProviderProfileInput
) => {
    const result = await prisma.providerProfile.update({
        where: { userId },
        data
    })
    return result
}




export const providerServices = {
    getAllProviders,
    getProviderById,
    getProviderProfile,
    updateProviderProfile
}