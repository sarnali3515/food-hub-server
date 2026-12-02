import { cartServices } from "./cart.service.js";
import paginationSorting from "../../helpers/paginationSorting.js";
const addToCart = async (req, res, next) => {
    try {
        const userId = req.user?.id;
        const result = await cartServices.addToCart(userId, req.body);
        res.status(201).json({
            success: true,
            data: result
        });
    }
    catch (error) {
        next(error);
    }
};
const getCart = async (req, res, next) => {
    try {
        const userId = req.user?.id;
        const { page, limit, skip, sortBy, sortOrder } = paginationSorting(req.query);
        const result = await cartServices.getCart({
            userId,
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
const updateCartItem = async (req, res, next) => {
    try {
        const userId = req.user?.id;
        const { cartItemId } = req.params;
        const result = await cartServices.updateCartItem(userId, cartItemId, req.body);
        res.json({
            success: true,
            message: "Cart Item updated successfully",
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
const removeCartItem = async (req, res, next) => {
    try {
        const userId = req.user?.id;
        const { cartItemId } = req.params;
        const result = await cartServices.removeCartItem(cartItemId, userId);
        res.json({
            success: true,
            message: "Cart Item removed",
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
export const cartController = {
    addToCart,
    getCart,
    updateCartItem,
    removeCartItem
};
