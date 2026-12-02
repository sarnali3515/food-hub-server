import { UserWhereInput } from "../../../generated/prisma/models"
import { prisma } from "../../lib/prisma"
import { Role } from "../../../generated/prisma/enums";

const getAllUsers = async ({
    search,
    role,
    status,
    page,
    limit,
    skip,
    sortBy,
    sortOrder
}: {
    search?: string | undefined,
    role?: string,
    status?: string,
    page: number,
    limit: number,
    skip: number,
    sortBy: string,
    sortOrder: string
}) => {
    const andConditions: UserWhereInput[] = []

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
                    email: {
                        contains: search as string,
                        mode: "insensitive"
                    }
                },
                {
                    phone: {
                        contains: search as string,
                        mode: "insensitive"
                    }
                },
            ]
        })
    }

    if (role) {
        andConditions.push({ role: role as Role })
    }
    if (status) {
        andConditions.push({ status })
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

const getUserById = async (userId: string) => {
    const result = await prisma.user.findUnique({
        where: { id: userId },
    })
    return result
}

const updateUserStatus = async (
    userId: string,
    status: string
) => {
    const result = await prisma.user.update({
        where: { id: userId },
        data: { status }
    })
    return result
}


export const adminServices = {
    getAllUsers,
    getUserById,
    updateUserStatus
}