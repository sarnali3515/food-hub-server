import { mealService } from "./meal.service.js";
import paginationSorting from "../../helpers/paginationSorting.js";
const createMeal = async (req, res, next) => {
    try {
        const userId = req.user?.id;
        const result = await mealService.createMeal(userId, req.body);
        res.status(201).json({
            success: true,
            data: result
        });
    }
    catch (error) {
        next(error);
    }
};
const getAllMeals = async (req, res, next) => {
    try {
        const { search } = req.query;
        const searchString = typeof search === 'string' ? search : undefined;
        // categoryId
        const categoryId = req.query.categoryId;
        const categoryIdString = typeof categoryId === "string" ? categoryId : undefined;
        // providerId
        const providerId = req.query.providerId;
        const providerIdString = typeof providerId === "string" ? providerId : undefined;
        // cuisine
        const cuisine = req.query.cuisine;
        const cuisineString = typeof cuisine === "string" ? cuisine : undefined;
        // dietaryType
        const dietaryType = req.query.dietaryType;
        const dietaryTypeString = typeof dietaryType === "string" ? dietaryType : undefined;
        // price range
        const minPrice = req.query.minPrice;
        const minPriceNum = typeof minPrice === "string" ? Number(minPrice) : undefined;
        const maxPrice = req.query.maxPrice;
        const maxPriceNum = typeof maxPrice === "string" ? Number(maxPrice) : undefined;
        const isAvailable = req.query.isAvailable
            ? req.query.isAvailable === 'true'
                ? true
                : req.query.isAvailable === 'false'
                    ? false
                    : undefined
            : undefined;
        const { page, limit, skip, sortBy, sortOrder } = paginationSorting(req.query);
        const result = await mealService.getAllMeals({
            search: searchString,
            categoryId: categoryIdString,
            providerId: providerIdString,
            cuisine: cuisineString,
            dietaryType: dietaryTypeString,
            minPrice: Number.isNaN(minPriceNum) ? undefined : minPriceNum,
            maxPrice: Number.isNaN(maxPriceNum) ? undefined : maxPriceNum,
            isAvailable,
            page,
            limit,
            skip,
            sortBy,
            sortOrder
        });
        res.json({
            success: true,
            ...result
        });
    }
    catch (error) {
        next(error);
    }
};
const getMealById = async (req, res, next) => {
    try {
        const { mealId } = req.params;
        const result = await mealService.getMealById(mealId);
        if (!result) {
            return res.status(404).json({
                success: false,
                message: "Meal not found",
            });
        }
        res.json({
            success: true,
            message: "Provider retrived successfully",
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
const updateMeal = async (req, res, next) => {
    try {
        const userId = req.user?.id;
        const { mealId } = req.params;
        const result = await mealService.updateMeal(userId, mealId, req.body);
        res.json({
            success: true,
            message: "Meal updated successfully",
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
const deleteMeal = async (req, res, next) => {
    try {
        const userId = req.user?.id;
        const { mealId } = req.params;
        const result = await mealService.deleteMeal(userId, mealId);
        res.json({
            success: true,
            message: "Meal deleted successfully",
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
export const mealControllers = {
    createMeal,
    getAllMeals,
    getMealById,
    updateMeal,
    deleteMeal
};
