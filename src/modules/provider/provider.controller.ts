import { NextFunction, Request, Response } from "express";
import { providerServices } from "./provider.service";
import paginationSorting from "../../helpers/paginationSorting";
import { UpdateProviderProfileInput } from "./provider.type";

const getAllProviders = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { search } = req.query;
        const searchString = typeof search === 'string' ? search : undefined

        const { page, limit, skip, sortBy, sortOrder } = paginationSorting(req.query)

        const result = await providerServices.getAllProviders({
            search: searchString,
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
        next(error)
    }
}


const getProviderById = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { providerId } = req.params
        const result = await providerServices.getProviderById(providerId as string);

        if (!result) {
            return res.status(404).json({
                success: false,
                message: "Provider not found",
            })
        }
        res.json({
            success: true,
            message: "Provider retrived successfully",
            data: result,
        })
    } catch (error) {
        next(error)
    }
}

const getProviderProfile = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = req.user?.id
        const result = await providerServices.getProviderProfile(userId as string);

        if (!result) {
            return res.status(404).json({
                success: false,
                message: "Provider profile not found",
            })
        }
        res.json({
            success: true,
            message: "Provider profile fetched successfully",
            data: result,
        })
    } catch (error) {
        next(error)
    }
}


const updateProviderProfile = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = req.user?.id
        const result = await providerServices.updateProviderProfile(
            userId as string,
            req.body as UpdateProviderProfileInput
        );
        res.json({
            success: true,
            message: "Provider profile updated successfully",
            data: result,
        })
    } catch (error) {
        next(error)
    }
}


export const providerControllers = {
    getAllProviders,
    getProviderById,
    getProviderProfile,
    updateProviderProfile
}