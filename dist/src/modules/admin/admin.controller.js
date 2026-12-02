import paginationSorting from "../../helpers/paginationSorting.js";
import { adminServices } from "./admin.service.js";
const getAllUsers = async (req, res, next) => {
    try {
        const { search } = req.query;
        const searchString = typeof search === 'string' ? search : undefined;
        const role = typeof req.query.role === "string" ? req.query.role : undefined;
        const status = typeof req.query.status === "string" ? req.query.status : undefined;
        const { page, limit, skip, sortBy, sortOrder } = paginationSorting(req.query);
        const result = await adminServices.getAllUsers({
            search: searchString,
            role,
            status,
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
const getUserById = async (req, res, next) => {
    try {
        const { userId } = req.params;
        const result = await adminServices.getUserById(userId);
        if (!result) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }
        res.json({
            success: true,
            message: "User retrieved successfully",
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
const updateUserStatus = async (req, res, next) => {
    try {
        const { userId } = req.params;
        const { status } = req.body;
        if (userId === req.user.id) {
            return res.status(400).json({
                success: false,
                message: "You cannot change your own status",
            });
        }
        const ALLOWED = ["ACTIVE", "SUSPENDED"];
        if (!status || !ALLOWED.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "status must be either ACTIVE or SUSPENDED",
            });
        }
        const result = await adminServices.updateUserStatus(userId, status);
        res.json({
            success: true,
            message: "User status updated successfully",
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
export const adminControllers = {
    getAllUsers,
    getUserById,
    updateUserStatus
};
