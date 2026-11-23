import { Category } from "../../../generated/prisma/client";
import { CategoryWhereInput } from "../../../generated/prisma/models";
import { prisma } from "../../lib/prisma";
import { UpdateCategoryInput } from "./category.type";

const createCategory = async (
    data: Omit<Category, "id" | "createdAt">
) => {
    const result = await prisma.category.create({
        data
    })
    return result
}

const getAllCategories = async ({
    search,
    isActive,
    page,
    limit,
    skip,
    sortBy,
    sortOrder
}: {
    search?: string | undefined,
    isActive?: boolean | undefined,
    page: number,
    limit: number,
    skip: number,
    sortBy: string,
    sortOrder: string
}) => {
    const andConditions: CategoryWhereInput[] = []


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

    if (typeof isActive === 'boolean') {
        andConditions.push({
            isActive
        })
    }

    const [data, total] = await prisma.$transaction([
        prisma.category.findMany({
            take: limit,
            skip,
            where: {
                AND: andConditions
            },
            orderBy: {
                [sortBy]: sortOrder
            }
        }),
        prisma.category.count({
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

const getCategoryById = async (categoryId: string) => {
    const result = await prisma.category.findUnique({
        where: { id: categoryId },
    })
    return result
}

const updateCategory = async (
    categoryId: string,
    data: UpdateCategoryInput
) => {
    const result = await prisma.category.update({
        where: { id: categoryId },
        data
    })
    return result
}

const deleteCategory = async (categoryId: string) => {
    const result = await prisma.category.update({
        where: { id: categoryId },
        data: { isActive: false },
    })

    return result
}



export const categoryServices = {
    createCategory,
    getAllCategories,
    getCategoryById,
    updateCategory,
    deleteCategory
}

