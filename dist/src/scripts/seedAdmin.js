import { prisma } from "../lib/prisma.js";
import { UserRole } from "../middlewares/auth.js";
async function seedAdmin() {
    try {
        console.log("***** Admin Seeding Started....");
        const adminData = {
            name: "Admin",
            email: "admin@gmail.com",
            role: UserRole.ADMIN,
            password: "admin1234"
        };
        console.log("***** Checking Admin Exist or not");
        // check if the user exist or not
        const existingUser = await prisma.user.findUnique({
            where: {
                email: adminData.email
            }
        });
        if (existingUser) {
            throw new Error("User already exists!!");
        }
        const signUpAdmin = await fetch("http://localhost:5000/api/auth/sign-up/email", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Origin": process.env.APP_URL,
            },
            body: JSON.stringify(adminData)
        });
        if (signUpAdmin.ok) {
            await prisma.user.update({
                where: {
                    email: adminData.email
                },
                data: {
                    emailVerified: true
                }
            });
            console.log("**** Email verification status updated!");
        }
        console.log("******* SUCCESS ******");
    }
    catch (error) {
        console.error(error);
    }
}
seedAdmin();
