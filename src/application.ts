import express from "express";
import { categoryRouter } from "./modules/category/category.route.js";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./lib/auth.js";
import cors from "cors"
import { notFound } from "./middlewares/notFound.js";
import errorHandler from "./middlewares/globalErrorHandler.js";
import { providerRouter } from "./modules/provider/provider.route.js";
import { mealRouter } from "./modules/meal/meal.route.js";
import { cartRouter } from "./modules/cart/cart.route.js";
import { adminOrderRouter, orderRouter, providerOrderRouter } from "./modules/order/order.route.js";
import { mealReviewRouter, reviewRouter } from "./modules/review/review.route.js";
import { adminUserRouter } from "./modules/admin/admin.route.js";

const app = express()

const allowedOrigins = [
    "http://localhost:3000",
    "https://foodelia.vercel.app",
];

app.use(cors({
    origin: allowedOrigins,
    credentials: true,
}));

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