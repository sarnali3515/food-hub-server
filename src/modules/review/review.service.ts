import { ReviewWhereInput } from "../../../generated/prisma/models";
import { prisma } from "../../lib/prisma";
import { createReviewInput, updateReviewInput } from "./review.type";

const createReview = async (
    userId: string,
    mealId: string,
    data: createReviewInput
) => {
    const order = await prisma.order.findUnique({
        where: { id: data.orderId },
        select: {
            id: true,
            status: true,
            customerId: true,
            orderItems: {
                select: { mealId: true },
            },
        },
    })

    if (!order) throw new Error("Order not found")
    if (order.customerId !== userId) throw new Error("Permission denied")
    if (order.status !== "DELIVERED") {
        throw new Error("You can only review delivered orders")
    }


    const hasMeal = order.orderItems.some(item => item.mealId === mealId)
    if (!hasMeal) {
        throw new Error("This meal is not part of this order")
    }



    const meal = await prisma.meal.findUnique({
        where: { id: mealId },
        select: { id: true },
    })
    if (!meal) throw new Error("Meal not found")


    const existing = await prisma.review.findUnique({
        where: {
            userId_orderId_mealId: {
                userId,
                orderId: data.orderId,
                mealId,
            },
        },
        select: { id: true },
    })
    if (existing) {
        throw new Error("You have already reviewed this meal for this order")
    }

    if (data.rating < 1 || data.rating > 5) {
        throw new Error("Rating must be between 1 and 5")
    }


    const result = await prisma.review.create({
        data: {
            ...data,
            userId,
            mealId
        },
        include: {
            user: { select: { id: true, name: true, image: true } },
        },
    })
    return result;
}


const getMealReviews = async ({
    mealId,
    page,
    limit,
    skip,
    sortBy,
    sortOrder,
}: {
    mealId: string
    page: number
    limit: number
    skip: number
    sortBy: string
    sortOrder: string
}) => {
    const [data, total] = await prisma.$transaction([
        prisma.review.findMany({
            where: { mealId },
            take: limit,
            skip,
            orderBy: { [sortBy]: sortOrder },
            include: {
                user: { select: { id: true, name: true, image: true } },
            },
        }),
        prisma.review.count({ where: { mealId } }),
    ])

    return {
        data,
        meta: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        },
    }
}


const updateReview = async (
    userId: string,
    reviewId: string,
    data: updateReviewInput
) => {
    const review = await prisma.review.findUnique({
        where: { id: reviewId },
        select: { userId: true },
    })
    if (!review || review.userId !== userId) {
        throw new Error("Review not found or permission denied")
    }

    const result = await prisma.review.update({
        where: { id: reviewId },
        data
    })
    return result
}

const deleteReview = async (userId: string, reviewId: string) => {

    const review = await prisma.review.findUnique({
        where: { id: reviewId },
        select: { userId: true },
    })
    if (!review || review.userId !== userId) {
        throw new Error("Review not found or permission denied")
    }

    const result = await prisma.review.delete({
        where: { id: reviewId }
    })

    return result
}


export const reviewService = {
    createReview,
    getMealReviews,
    updateReview,
    deleteReview
}