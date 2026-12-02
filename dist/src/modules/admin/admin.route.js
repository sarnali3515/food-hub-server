import { Router } from "express";
import auth, { UserRole } from "../../middlewares/auth.js";
import { adminControllers } from "./admin.controller.js";
const router = Router();
router.get("/", auth(UserRole.ADMIN), adminControllers.getAllUsers);
router.get("/:userId", auth(UserRole.ADMIN), adminControllers.getUserById);
router.patch("/:userId", auth(UserRole.ADMIN), adminControllers.updateUserStatus);
// router.get("/stats", auth(UserRole.ADMIN), adminControllers.getDashboardStats)
export const adminUserRouter = router;
