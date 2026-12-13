import { Router } from "express";
import { mealControllers } from "./meal.controller";
import auth, { UserRole } from "../../middlewares/auth";

const router = Router()

router.post("/", auth(UserRole.PROVIDER), mealControllers.createMeal)
router.get("/", mealControllers.getAllMeals)
router.get("/provider-meals", auth(UserRole.PROVIDER), mealControllers.getProviderMeals)
router.get("/:mealId", mealControllers.getMealById)
router.patch("/:mealId", auth(UserRole.PROVIDER), mealControllers.updateMeal)
router.delete("/:mealId", auth(UserRole.PROVIDER), mealControllers.deleteMeal)

export const mealRouter = router;