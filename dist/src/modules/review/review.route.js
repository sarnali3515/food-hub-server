import { Router } from "express";
import auth, { UserRole } from "../../middlewares/auth.js";
import { reviewControllers } from "./review.controller.js";
const router = Router();
const reviewsRouter = Router();
// Meal specific reviews  
router.get("/:mealId/reviews", reviewControllers.getMealReviews);
router.post("/:mealId/reviews", auth(UserRole.CUSTOMER), reviewControllers.createReview);
// Own review
reviewsRouter.patch("/:reviewId", auth(UserRole.CUSTOMER), reviewControllers.updateReview);
reviewsRouter.delete("/:reviewId", auth(UserRole.CUSTOMER), reviewControllers.deleteReview);
export const mealReviewRouter = router;
export const reviewRouter = reviewsRouter;
