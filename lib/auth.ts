import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export const auth = betterAuth({
    database: prismaAdapter(prisma, {
        provider: "postgresql",
    }),
    emailAndPassword: {
        enabled: true,
        autoSignIn: true,
    },
    trustedOrigins: [
        "http://localhost:3000",
        "http://192.168.2.126:3000",
        "https://www.worldscope.news",
        "https://worldscope.news"
    ],
});
