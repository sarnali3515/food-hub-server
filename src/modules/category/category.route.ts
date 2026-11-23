import { Router } from "express";
import { categoryControllers } from "./category.controller";
import auth, { UserRole } from "../../middlewares/auth";

const router = Router()

router.post("/", auth(UserRole.ADMIN), categoryControllers.createCategory)
router.get("/", categoryControllers.getAllCategories)
router.get("/:categoryId", categoryControllers.getCategoryById)
router.patch("/:categoryId", auth(UserRole.ADMIN), categoryControllers.updateCategory)
router.delete("/:categoryId", auth(UserRole.ADMIN), categoryControllers.deleteCategory)

export const categoryRouter = router