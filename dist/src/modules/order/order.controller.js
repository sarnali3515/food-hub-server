import { orderService } from "./order.service.js";
import paginationSorting from "../../helpers/paginationSorting.js";
// ----------- CUSTOMER ORDER ------------- //
const createOrder = async (req, res, next) => {
    try {
        const { deliveryAddress, phone, paymentMethod } = req.body;
        if (!deliveryAddress || typeof deliveryAddress !== "string") {
            return res.status(400).json({ success: false, message: "deliveryAddress is required" });
        }
        if (!phone || typeof phone !== "string") {
            return res.status(400).json({ success: false, message: "phone is required" });
        }
        const data = {
            deliveryAddress: deliveryAddress.trim(),
            phone: phone.trim(),
            ...(paymentMethod && { paymentMethod }),
        };
        const result = await orderService.createOrder(req.user.id, req.body);
        res.status(201).json({
            success: true,
            data: result
        });
    }
    catch (error) {
        next(error);
    }
};
const getMyOrders = async (req, res, next) => {
    try {
        const userId = req.user?.id;
        const { page, limit, skip, sortBy, sortOrder } = paginationSorting(req.query);
        const result = await orderService.getMyOrders({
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
const getOrderDetails = async (req, res, next) => {
    try {
        const userId = req.user?.id;
        const { orderId } = req.params;
        const result = await orderService.getOrderDetails(userId, orderId);
        res.json({
            success: true,
            data: result
        });
    }
    catch (error) {
        next(error);
    }
};
const cancelOrder = async (req, res, next) => {
    try {
        const userId = req.user?.id;
        const { orderId } = req.params;
        const result = await orderService.cancelOrder(userId, orderId);
        res.json({
            success: true,
            message: "Order cancelled successfully",
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
// ----------- PROVIDER ORDER ------------- //
const getProviderOrders = async (req, res, next) => {
    try {
        const userId = req.user?.id;
        const { page, limit, skip, sortBy, sortOrder } = paginationSorting(req.query);
        const result = await orderService.getProviderOrders({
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
const getProviderOrderDetails = async (req, res, next) => {
    try {
        const userId = req.user?.id;
        const { orderId } = req.params;
        const result = await orderService.getProviderOrderDetails(userId, orderId);
        res.json({
            success: true,
            data: result
        });
    }
    catch (error) {
        next(error);
    }
};
const updateOrderStatus = async (req, res, next) => {
    try {
        const userId = req.user?.id;
        const { orderId } = req.params;
        const { status } = req.body;
        const result = await orderService.updateOrderStatus(userId, orderId, status);
        res.json({
            success: true,
            message: "Order status updated successfully",
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
const getAllOrders = async (req, res, next) => {
    try {
        const { page, limit, skip, sortBy, sortOrder } = paginationSorting(req.query);
        const result = await orderService.getAllOrders({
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
export const orderControllers = {
    createOrder,
    getMyOrders,
    getOrderDetails,
    cancelOrder,
    getProviderOrders,
    getProviderOrderDetails,
    updateOrderStatus,
    getAllOrders
};
