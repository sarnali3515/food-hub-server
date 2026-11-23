import { Request, Response } from "express";
import { categoryServices } from "./category.service";
import paginationSorting from "../../helpers/paginationSorting";
import { UpdateCategoryInput } from "./category.type";

const createCategory = async (req: Request, res: Response) => {
    try {
        const result = await categoryServices.createCategory(req.body);
        res.status(201).json({
            success: true,
            data: result
        })

    } catch (error) {
        res.status(400).json({
            success: false,
            error: "Failed to create Category",
            details: error
        })
    }
}

const getAllCategories = async (req: Request, res: Response) => {
    try {
        const { search } = req.query;
        const searchString = typeof search === 'string' ? search : undefined


        const isActive = req.query.isActive
            ? req.query.isActive === 'true'
                ? true
                : req.query.isActive === 'false'
                    ? false
                    : undefined
            : undefined;

        const { page, limit, skip, sortBy, sortOrder } = paginationSorting(req.query)

        const result = await categoryServices.getAllCategories({
            search: searchString,
            isActive,
            page,
            limit,
            skip,
            sortBy,
            sortOrder
        })

        res.json({
            success: true,
            ...result
        })

    } catch (error) {
        res.status(400).json({
            success: false,
            error: "Failed to fetch Category",
            details: error
        })
    }

}

const getCategoryById = async (req: Request, res: Response) => {
    try {
        const { categoryId } = req.params
        const result = await categoryServices.getCategoryById(categoryId as string);

        if (!result) {
            return res.status(404).json({
                success: false,
                message: "Category not found",
            })
        }
        res.json({
            success: true,
            message: "Category retrived successfully",
            data: result,
        })
    } catch (error) {
        res.status(400).json({
            success: false,
            error: "Failed to retrieve Category",
            details: error
        })
    }
}

const updateCategory = async (req: Request, res: Response) => {
    try {
        const { categoryId } = req.params
        const result = await categoryServices.updateCategory(
            categoryId as string,
            req.body as UpdateCategoryInput
        );
        res.json({
            success: true,
            message: "Category updated successfully",
            data: result,
        })
    } catch (error) {
        res.status(400).json({
            success: false,
            error: "Failed to update Category",
            details: error
        })
    }
}

const deleteCategory = async (req: Request, res: Response) => {
    try {
        const { categoryId } = req.params
        const result = await categoryServices.deleteCategory(categoryId as string);
        res.json({
            success: true,
            message: "Category deleted successfully",
            data: result,
        })
    } catch (error) {
        res.status(400).json({
            success: false,
            error: "Failed to delete Category",
            details: error
        })
    }
}


export const categoryControllers = {
    createCategory,
    getAllCategories,
    getCategoryById,
    updateCategory,
    deleteCategory
}