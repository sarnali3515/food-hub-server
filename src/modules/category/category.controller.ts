import { Request, Response } from "express";
import { categoryServices } from "./category.service";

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

        // pagination and sorting
        const page = Number(req.query.page ?? 1);
        const limit = Number(req.query.limit ?? 10);
        const skip = (page - 1) * limit;
        const sortBy = req.query.sortBy as string | undefined
        const sortOrder = req.query.sortOrder as string | undefined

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
            data: result
        })

    } catch (error) {
        res.status(400).json({
            success: false,
            error: "Failed to fetch Category",
            details: error
        })
    }

}


export const categoryControllers = {
    createCategory,
    getAllCategories
}