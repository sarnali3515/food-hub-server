import { Router } from "express";
import { categoryControllers } from "./category.controller";
import auth, { UserRole } from "../../middlewares/auth";

const router = Router()

router.post("/", auth(UserRole.ADMIN), categoryControllers.createCategory)
router.get("/", categoryControllers.getAllCategories)

export const categoryRouter = router