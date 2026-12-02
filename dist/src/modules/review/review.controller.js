import { reviewService } from "./review.service.js";
import paginationSorting from "../../helpers/paginationSorting.js";
const createReview = async (req, res, next) => {
    try {
        const userId = req.user?.id;
        const { mealId } = req.params;
        const result = await reviewService.createReview(userId, mealId, req.body);
        res.status(201).json({
            success: true,
            data: result
        });
    }
    catch (error) {
        next(error);
    }
};
const getMealReviews = async (req, res, next) => {
    try {
        const { mealId } = req.params;
        const { page, limit, skip, sortBy, sortOrder } = paginationSorting(req.query);
        const result = await reviewService.getMealReviews({
            mealId: mealId,
            page,
            limit,
            skip,
            sortBy,
            sortOrder
        });
        res.json({
            success: true,
            ...result,
        });
    }
    catch (error) {
        next(error);
    }
};
const updateReview = async (req, res, next) => {
    try {
        const userId = req.user?.id;
        const { reviewId } = req.params;
        const result = await reviewService.updateReview(userId, reviewId, req.body);
        res.json({
            success: true,
            message: "Review updated successfully",
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
const deleteReview = async (req, res, next) => {
    try {
        const userId = req.user?.id;
        const { reviewId } = req.params;
        const result = await reviewService.deleteReview(userId, reviewId);
        res.json({
            success: true,
            message: "Review deleted",
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
export const reviewControllers = {
    createReview,
    getMealReviews,
    updateReview,
    deleteReview
};
