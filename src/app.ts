import express from "express";
import { categoryRouter } from "./modules/category/category.route";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./lib/auth";
import cors from "cors"
import { notFound } from "./middlewares/notFound";
import errorHandler from "./middlewares/globalErrorHandler";
import { providerRouter } from "./modules/provider/provider.route";
import { mealRouter } from "./modules/meal/meal.route";
import { cartRouter } from "./modules/cart/cart.route";
import { adminOrderRouter, orderRouter, providerOrderRouter } from "./modules/order/order.route";
import { mealReviewRouter, reviewRouter } from "./modules/review/review.route";
import { adminUserRouter } from "./modules/admin/admin.route";

const app = express()

app.use(cors({
    origin: process.env.APP_URL || "http://localhost:3000",
    credentials: true
}))

app.all('/api/auth/{*any}', toNodeHandler(auth));

app.use(express.json())

app.get("/", (req, res) => {
    res.send("Server is running...");
})

app.use("/api/category", categoryRouter)
app.use("/api/providers", providerRouter)
app.use("/api/provider/meals", mealRouter)
app.use("/api/cart", cartRouter)
app.use("/api/orders", orderRouter)
app.use("/api/provider/orders", providerOrderRouter)
app.use("/api/meals", mealReviewRouter)
app.use("/api/reviews", reviewRouter)
app.use("/api/admin/orders", adminOrderRouter)
app.use("/api/admin/users", adminUserRouter)


app.use(notFound)
app.use(errorHandler)

export default app;