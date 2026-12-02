import { Router } from "express";
import auth, { UserRole } from "../../middlewares/auth.js";
import { cartController } from "./cart.controller.js";
const router = Router();
router.get("/", auth(UserRole.CUSTOMER), cartController.getCart);
router.post("/", auth(UserRole.CUSTOMER), cartController.addToCart);
router.patch("/:cartItemId", auth(UserRole.CUSTOMER), cartController.updateCartItem);
router.delete("/:cartItemId", auth(UserRole.CUSTOMER), cartController.removeCartItem);
export const cartRouter = router;
