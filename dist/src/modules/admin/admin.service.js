import { prisma } from "../../lib/prisma.js";
const getAllUsers = async ({ search, role, status, page, limit, skip, sortBy, sortOrder }) => {
    const andConditions = [];
    if (search) {
        andConditions.push({
            OR: [
                {
                    name: {
                        contains: search,
                        mode: "insensitive"
                    }
                },
                {
                    email: {
                        contains: search,
                        mode: "insensitive"
                    }
                },
                {
                    phone: {
                        contains: search,
                        mode: "insensitive"
                    }
                },
            ]
        });
    }
    if (role) {
        andConditions.push({ role: role });
    }
    if (status) {
        andConditions.push({ status });
    }
    const [data, total] = await prisma.$transaction([
        prisma.user.findMany({
            take: limit,
            skip,
            where: {
                AND: andConditions
            },
            select: {
                id: true,
                name: true,
                email: true,
                image: true,
                phone: true,
                role: true,
                status: true,
                createdAt: true,
                _count: {
                    select: {
                        customerOrders: true,
                        providerOrders: true,
                    },
                },
            },
            orderBy: {
                [sortBy]: sortOrder
            },
        }),
        prisma.user.count({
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
const getUserById = async (userId) => {
    const result = await prisma.user.findUnique({
        where: { id: userId },
    });
    return result;
};
const updateUserStatus = async (userId, status) => {
    const result = await prisma.user.update({
        where: { id: userId },
        data: { status }
    });
    return result;
};
export const adminServices = {
    getAllUsers,
    getUserById,
    updateUserStatus
};
