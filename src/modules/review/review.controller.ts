import { NextFunction, Request, Response } from "express"
import { reviewService } from "./review.service";
import paginationSorting from "../../helpers/paginationSorting";

const createReview = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = req.user?.id
        const { mealId } = req.params
        const result = await reviewService.createReview(
            userId as string,
            mealId as string,
            req.body
        );

        res.status(201).json({
            success: true,
            data: result
        })

    } catch (error) {
        next(error)
    }
}

const getMealReviews = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { mealId } = req.params

        const { page, limit, skip, sortBy, sortOrder } = paginationSorting(req.query)

        const result = await reviewService.getMealReviews(
            {
                mealId: mealId as string,
                page,
                limit,
                skip,
                sortBy,
                sortOrder
            });

        res.json({
            success: true,
            ...result,
        })
    } catch (error) {
        next(error)
    }
}

const updateReview = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = req.user?.id as string
        const { reviewId } = req.params
        const result = await reviewService.updateReview(
            userId,
            reviewId as string,
            req.body
        );
        res.json({
            success: true,
            message: "Review updated successfully",
            data: result,
        })
    } catch (error) {
        next(error)
    }
}

const deleteReview = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = req.user?.id as string
        const { reviewId } = req.params
        const result = await reviewService.deleteReview(userId, reviewId as string);
        res.json({
            success: true,
            message: "Review deleted",
            data: result,
        })
    } catch (error) {
        next(error)
    }
}


export const reviewControllers = {
    createReview,
    getMealReviews,
    updateReview,
    deleteReview
}