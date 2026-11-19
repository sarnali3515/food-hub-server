import { Request, Response } from "express";
import { categoryServices } from "./category.service";

const createCategory = async (req: Request, res: Response) => {
    try {
        const result = await categoryServices.createCategory(req.body);
        res.status(201).json(result)

    } catch (error) {
        res.status(400).json({
            error: "Failed to create Category",
            details: error
        })
    }
}

export const categoryControllers = {
    createCategory
}