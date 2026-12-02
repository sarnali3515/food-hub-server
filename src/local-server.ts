import app from "./application.js";
import { prisma } from "./lib/prisma.js";

if (process.env.NODE_ENV !== "production") {
    const PORT = process.env.PORT || 5000;
    prisma.$connect().then(() => {
        app.listen(PORT, () => console.log(`Server on ${PORT}`));
    });
}

export default app;