import { categoryServices } from "./category.service.js";
import paginationSorting from "../../helpers/paginationSorting.js";
const createCategory = async (req, res, next) => {
    try {
        const result = await categoryServices.createCategory(req.body);
        res.status(201).json({
            success: true,
            data: result
        });
    }
    catch (error) {
        next(error);
    }
};
const getAllCategories = async (req, res, next) => {
    try {
        const { search } = req.query;
        const searchString = typeof search === 'string' ? search : undefined;
        const isActive = req.query.isActive
            ? req.query.isActive === 'true'
                ? true
                : req.query.isActive === 'false'
                    ? false
                    : undefined
            : undefined;
        const { page, limit, skip, sortBy, sortOrder } = paginationSorting(req.query);
        const result = await categoryServices.getAllCategories({
            search: searchString,
            isActive,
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
const getCategoryById = async (req, res, next) => {
    try {
        const { categoryId } = req.params;
        const result = await categoryServices.getCategoryById(categoryId);
        if (!result) {
            return res.status(404).json({
                success: false,
                message: "Category not found",
            });
        }
        res.json({
            success: true,
            message: "Category retrived successfully",
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
const updateCategory = async (req, res, next) => {
    try {
        const { categoryId } = req.params;
        const result = await categoryServices.updateCategory(categoryId, req.body);
        res.json({
            success: true,
            message: "Category updated successfully",
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
const deleteCategory = async (req, res, next) => {
    try {
        const { categoryId } = req.params;
        const result = await categoryServices.deleteCategory(categoryId);
        res.json({
            success: true,
            message: "Category deleted successfully",
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
export const categoryControllers = {
    createCategory,
    getAllCategories,
    getCategoryById,
    updateCategory,
    deleteCategory
};
