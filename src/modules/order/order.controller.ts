import { NextFunction, Request, Response } from "express";
import { orderService } from "./order.service";
import { CreateOrderInput } from "./order.type";
import paginationSorting from "../../helpers/paginationSorting";


// ----------- CUSTOMER ORDER ------------- //
const createOrder = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { deliveryAddress, phone, paymentMethod, items } = req.body

        if (!deliveryAddress || typeof deliveryAddress !== "string") {
            return res.status(400).json({ success: false, message: "deliveryAddress is required" })
        }
        if (!phone || typeof phone !== "string") {
            return res.status(400).json({ success: false, message: "phone is required" })
        }

        const data: CreateOrderInput = {
            deliveryAddress: deliveryAddress.trim(),
            phone: phone.trim(),
            ...(paymentMethod && { paymentMethod }),
            ...(Array.isArray(items) && items.length > 0 && { items }),
        }

        const result = await orderService.createOrder(req.user!.id as string, data);

        res.status(201).json({
            success: true,
            data: result
        })

    } catch (error) {
        next(error)
    }
}

const getMyOrders = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = req.user?.id as string
        const { page, limit, skip, sortBy, sortOrder } = paginationSorting(req.query)

        const result = await orderService.getMyOrders({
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
const getOrderDetails = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = req.user?.id as string
        const { orderId } = req.params
        const result = await orderService.getOrderDetails(userId, orderId as string)

        res.json({
            success: true,
            data: result
        })

    } catch (error) {
        next(error)
    }

}

const cancelOrder = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = req.user?.id as string
        const { orderId } = req.params
        const result = await orderService.cancelOrder(userId, orderId as string);
        res.json({
            success: true,
            message: "Order cancelled successfully",
            data: result,
        })
    } catch (error) {
        next(error)
    }
}




// ----------- PROVIDER ORDER ------------- //

const getProviderOrders = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = req.user?.id as string
        const { page, limit, skip, sortBy, sortOrder } = paginationSorting(req.query)

        const result = await orderService.getProviderOrders({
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

const getProviderOrderDetails = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = req.user?.id as string
        const { orderId } = req.params
        const result = await orderService.getProviderOrderDetails(userId, orderId as string)

        res.json({
            success: true,
            data: result
        })

    } catch (error) {
        next(error)
    }

}

const updateOrderStatus = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = req.user?.id as string
        const { orderId } = req.params
        const { status } = req.body

        const result = await orderService.updateOrderStatus(userId, orderId as string, status);
        res.json({
            success: true,
            message: "Order status updated successfully",
            data: result,
        })
    } catch (error) {
        next(error)
    }
}



const getAllOrders = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { page, limit, skip, sortBy, sortOrder } = paginationSorting(req.query)

        const result = await orderService.getAllOrders({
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

export const orderControllers = {
    createOrder,
    getMyOrders,
    getOrderDetails,
    cancelOrder,

    getProviderOrders,
    getProviderOrderDetails,
    updateOrderStatus,

    getAllOrders
}
