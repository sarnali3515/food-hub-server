import { prisma } from "../../lib/prisma.js";
const getAllProviders = async ({ search, page, limit, skip, sortBy, sortOrder }) => {
    const andConditions = [
        {
            user: {
                status: "ACTIVE",
            },
        },
    ];
    if (search) {
        andConditions.push({
            OR: [
                {
                    restaurantName: {
                        contains: search,
                        mode: "insensitive"
                    }
                },
                {
                    description: {
                        contains: search,
                        mode: "insensitive"
                    }
                },
                {
                    address: {
                        contains: search,
                        mode: "insensitive"
                    }
                },
            ]
        });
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
    ]);
    return {
        data,
        meta: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        }
    };
};
const getProviderById = async (providerId) => {
    const result = await prisma.providerProfile.findUnique({
        where: { id: providerId },
        include: {
            user: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    image: true,
                    status: true, // for suspended check
                },
            },
            meals: {
                where: { isAvailable: true }, // only available meals
                include: {
                    category: {
                        select: { id: true, name: true },
                    },
                },
                orderBy: { createdAt: "desc" },
            },
            _count: {
                select: { meals: true },
            },
        },
    });
    return result;
};
// provider profile get by id
const getProviderProfile = async (userId) => {
    const result = await prisma.providerProfile.findUnique({
        where: { userId },
        include: {
            user: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    image: true,
                    status: true, // for suspended check
                },
            },
            _count: {
                select: { meals: true },
            },
        },
    });
    return result;
};
const updateProviderProfile = async (userId, data) => {
    const result = await prisma.providerProfile.update({
        where: { userId },
        data
    });
    return result;
};
export const providerServices = {
    getAllProviders,
    getProviderById,
    getProviderProfile,
    updateProviderProfile
};
