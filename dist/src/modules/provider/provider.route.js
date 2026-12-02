import { Router } from "express";
import { providerControllers } from "./provider.controller.js";
import auth, { UserRole } from "../../middlewares/auth.js";
const router = Router();
router.get("/", providerControllers.getAllProviders);
router.get("/profile", auth(UserRole.PROVIDER), providerControllers.getProviderProfile);
router.patch("/profile", auth(UserRole.PROVIDER), providerControllers.updateProviderProfile);
router.get("/:providerId", providerControllers.getProviderById);
export const providerRouter = router;
