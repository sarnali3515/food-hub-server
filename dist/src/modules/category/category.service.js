import { prisma } from "../../lib/prisma.js";
const createCategory = async (data) => {
    const result = await prisma.category.create({
        data
    });
    return result;
};
const getAllCategories = async ({ search, isActive, page, limit, skip, sortBy, sortOrder }) => {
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
                    description: {
                        contains: search,
                        mode: "insensitive"
                    }
                },
            ]
        });
    }
    if (typeof isActive === 'boolean') {
        andConditions.push({
            isActive
        });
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
const getCategoryById = async (categoryId) => {
    const result = await prisma.category.findUnique({
        where: { id: categoryId },
    });
    return result;
};
const updateCategory = async (categoryId, data) => {
    const result = await prisma.category.update({
        where: { id: categoryId },
        data
    });
    return result;
};
const deleteCategory = async (categoryId) => {
    const result = await prisma.category.update({
        where: { id: categoryId },
        data: { isActive: false },
    });
    return result;
};
export const categoryServices = {
    createCategory,
    getAllCategories,
    getCategoryById,
    updateCategory,
    deleteCategory
};
