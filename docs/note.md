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