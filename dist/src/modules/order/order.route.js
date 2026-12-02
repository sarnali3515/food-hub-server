import { Router } from "express";
import auth, { UserRole } from "../../middlewares/auth.js";
import { orderControllers } from "./order.controller.js";
const router = Router();
const providerRouter = Router();
const adminRouter = Router();
// ----------- CUSTOMER ORDER ------------- //
router.post("/", auth(UserRole.CUSTOMER), orderControllers.createOrder);
router.get("/", auth(UserRole.CUSTOMER), orderControllers.getMyOrders);
router.get("/:orderId", auth(UserRole.CUSTOMER), orderControllers.getOrderDetails);
router.patch("/:orderId/cancel", auth(UserRole.CUSTOMER), orderControllers.cancelOrder);
// ----------- PROVIDER ORDER ------------- //
providerRouter.get("/", auth(UserRole.PROVIDER), orderControllers.getProviderOrders);
providerRouter.get("/:orderId", auth(UserRole.PROVIDER), orderControllers.getProviderOrderDetails);
providerRouter.patch("/:orderId", auth(UserRole.PROVIDER), orderControllers.updateOrderStatus);
// ----------- ALL ORDER (ADMIN) ------------- //
adminRouter.get("/", auth(UserRole.ADMIN), orderControllers.getAllOrders);
export const orderRouter = router;
export const providerOrderRouter = providerRouter;
export const adminOrderRouter = adminRouter;
