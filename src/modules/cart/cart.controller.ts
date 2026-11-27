import { NextFunction, Request, Response } from "express";
import { cartServices } from "./cart.service";
import paginationSorting from "../../helpers/paginationSorting";
import { UpdateCartInput } from "./cart.type";

const addToCart = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = req.user?.id
        const result = await cartServices.addToCart(userId as string, req.body);

        res.status(201).json({
            success: true,
            data: result
        })

    } catch (error) {
        next(error)
    }
}

const getCart = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = req.user?.id as string
        const { page, limit, skip, sortBy, sortOrder } = paginationSorting(req.query)

        const result = await cartServices.getCart({
            userId,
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

const updateCartItem = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = req.user?.id as string
        const { cartItemId } = req.params
        const result = await cartServices.updateCartItem(
            userId,
            cartItemId as string,
            req.body as UpdateCartInput
        );
        res.json({
            success: true,
            message: "Cart Item updated successfully",
            data: result,
        })
    } catch (error) {
        next(error)
    }
}

const removeCartItem = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = req.user?.id as string
        const { cartItemId } = req.params
        const result = await cartServices.removeCartItem(cartItemId as string, userId);
        res.json({
            success: true,
            message: "Cart Item removed",
            data: result,
        })
    } catch (error) {
        next(error)
    }
}


export const cartController = {
    addToCart,
    getCart,
    updateCartItem,
    removeCartItem
}