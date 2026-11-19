import { Router } from "express";
import { categoryControllers } from "./category.controller";

const router = Router()

router.post("/", categoryControllers.createCategory)

export const categoryRouter = router