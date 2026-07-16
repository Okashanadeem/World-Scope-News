"use server";

import { prisma } from "@/lib/db";

export async function subscribeNewsletter(formData: FormData) {
    const email = formData.get("email") as string;
    
    if (!email || !email.includes("@")) {
        return { error: "Please enter a valid email address." };
    }

    try {
        await prisma.subscriber.create({
            data: { email }
        });
        return { success: "Thanks for subscribing to our daily briefing!" };
    } catch (error: any) {
        if (error.code === 'P2002') {
            return { error: "You are already subscribed to the newsletter!" };
        }
        console.error("Newsletter error:", error);
        return { error: "Internal server error. Please try again later." };
    }
}
