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
        const result = await categoryServices.getAllCategories()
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