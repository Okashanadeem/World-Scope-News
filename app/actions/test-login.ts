"use server";

import { cookies } from "next/headers";

export async function checkTestLogin(email: string, pass: string) {
    const testEmail = process.env.TEST_ADMIN_EMAIL;
    const testPass = process.env.TEST_ADMIN_PASSWORD;

    // If test credentials are not set in .env, ignore
    if (!testEmail || !testPass) return { success: false };

    if (email === testEmail && pass === testPass) {
        // Set a secure cookie to bypass middleware for 24 hours
        (await cookies()).set("test_admin_bypass", "true", { 
            path: "/", 
            httpOnly: true,
            maxAge: 86400 
        });
        return { success: true };
    }

    return { success: false };
}
