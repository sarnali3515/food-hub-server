import { Router } from "express"
import auth, { UserRole } from "../../middlewares/auth"
import { orderControllers } from "./order.controller"

const router = Router()

router.post("/", auth(UserRole.CUSTOMER), orderControllers.createOrder)
router.get("/", auth(UserRole.CUSTOMER), orderControllers.getMyOrders)
router.get("/:orderId", auth(UserRole.CUSTOMER), orderControllers.getOrderDetails)
router.patch("/:orderId/cancel", auth(UserRole.CUSTOMER), orderControllers.cancelOrder)

export const orderRouter = router