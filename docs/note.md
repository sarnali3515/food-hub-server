1. PROJECT SETUP
https://www.prisma.io/docs/v7/prisma-orm/quickstart/postgresql

npm init
npm install typescript tsx @types/node --save-dev
npx tsc --init

npm install prisma@prev @types/pg --save-dev
npm install @prisma/client@7 @prisma/adapter-pg pg dotenv


tsconfig.json ->
{
  "compilerOptions": {
    "module": "ESNext",
    "moduleResolution": "bundler",
    "target": "ES2023",
    "strict": true,
    "esModuleInterop": true,
    "ignoreDeprecations": "6.0"
  }
}


package.json ->
{
  "type": "module"
}


check CLI ->
npx prisma


run-> 
npx prisma init --datasource-provider postgresql --output ../generated/prisma


fix env ->
DATABASE_URL="postgresql://username:password@localhost:5432/mydb?schema=public"


add to schema.prisma ->
model User { 
  id    Int     @id @default(autoincrement()) 
  email String  @unique
  name  String?
  posts Post[]
} 
model Post { 
  id        Int     @id @default(autoincrement()) 
  title     String
  content   String?
  published Boolean @default(false) 
  author    User    @relation(fields: [authorId], references: [id]) 
  authorId  Int
} 


run-> 
npx prisma migrate dev

npx prisma generate


create lib/prisma.ts and add ->
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const connectionString = `${process.env.DATABASE_URL}`;

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

export { prisma };




now write schema, all models

thn run ->
npx prisma mrigrate dev
npx prisma generate

thn create src/server.ts ->
import app from "./app";
import { prisma } from "./lib/prisma";

const PORT = process.env.PORT || 5000

async function main() {
    try {
        await prisma.$connect();
        console.log("Connected to the database successfully");

        app.listen(PORT, () => {
            console.log(`Server is running on http://localhost:${PORT}`)
        })

    } catch (error) {
        console.log("Error", error);
        await prisma.$disconnect();
        process.exit(1);
    }
}

main()




create src/app.ts ->
import express from "express";

const app = express()

app.get("/", (req, res) => {
    res.send("Server is running...");
})

export default app;




BETTER AUTH SETUP
https://better-auth.com/docs/installation

npm install better-auth

add to env -> 
BETTER_AUTH_SECRET= generate the secret
BETTER_AUTH_URL=http://localhost:3000 # Base URL of your app


create lib/auth.ts ->
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "@/lib/prisma"; // your prisma client instance

export const auth = betterAuth({
    database: prismaAdapter(prisma, {
        provider: "postgresql", // or "mysql", "sqlite", ...etc
    }),
});


run->
npx auth@latest generate
npx prisma migrate dev
npx prisma generate


add to app.ts
app.all('/api/auth/{*any}', toNodeHandler(auth));


add to auth.ts->
 emailAndPassword: { 
    enabled: true, 
  }, 



add to auth.ts-> 
user: {
        additionalFields: {
            role: {
                type: "string",
                defaultValue: "USER",
                required: false
            },
            phone: {
                type: "string",
                required: false
            },
            status: {
                type: "string",
                defaultValue: "ACTIVE",
                required: false
            }
        }
    }


thn run->
npx auth@latest generate
npx prisma migrate dev 
npx prisma generate


add to auth.ts->
 trustedOrigins: [process.env.APP_URL!],



 add to app.ts->
 app.use(cors({
    origin: process.env.APP_URL || "http://localhost:3000",
    credentials: true
}))