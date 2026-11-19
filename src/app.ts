import express from "express";
import { categoryRouter } from "./modules/category/category.route";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./lib/auth";

const app = express()

app.all('/api/auth/{*any}', toNodeHandler(auth));

app.use(express.json())

app.get("/", (req, res) => {
    res.send("Server is running...");
})

app.use("/category", categoryRouter)

export default app;