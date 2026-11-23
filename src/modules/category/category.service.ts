import { Category } from "../../../generated/prisma/client";
import { CategoryWhereInput } from "../../../generated/prisma/models";
import { prisma } from "../../lib/prisma";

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
    isActive
}: {
    search?: string | undefined,
    isActive?: boolean | undefined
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


    const result = await prisma.category.findMany({
        where: {
            AND: andConditions
        }
    });
    return result
}



export const categoryServices = {
    createCategory,
    getAllCategories
}

