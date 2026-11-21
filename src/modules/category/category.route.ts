import { Router } from "express";
import { categoryControllers } from "./category.controller";
import auth, { UserRole } from "../../middlewares/auth";

const router = Router()

router.post("/", auth(UserRole.CUSTOMER), categoryControllers.createCategory)

export const categoryRouter = router