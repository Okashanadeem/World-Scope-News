"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { checkTestLogin } from "@/app/actions/test-login";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();

        // 1. Check if these are the test credentials from .env
        const testRes = await checkTestLogin(email, password);
        if (testRes.success) {
            router.push("/admin");
            return;
        }

        // 2. Otherwise proceed with actual Better Auth sign-in
        const { data, error } = await authClient.signIn.email({
            email,
            password,
        });

        if (error) {
            setError(error.message || "An unknown error occurred");
        } else {
            router.push("/admin");
        }
    };

    return (
        <div className="flex h-screen w-screen items-center justify-center bg-zinc-950">
            <div className="w-full max-w-md p-8 rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl">
                <h1 className="text-3xl font-bold text-white mb-6 text-center">Admin Login</h1>
                {error && <p className="text-red-500 mb-4 text-center">{error}</p>}
                <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                        <label className="block text-zinc-400 mb-2 text-sm">Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full p-3 rounded-lg bg-zinc-800 text-white border border-zinc-700 focus:outline-none focus:border-zinc-500 transition-colors"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-zinc-400 mb-2 text-sm">Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full p-3 rounded-lg bg-zinc-800 text-white border border-zinc-700 focus:outline-none focus:border-zinc-500 transition-colors"
                            required
                        />
                    </div>
                    <Button type="submit" className="w-full mt-4 bg-white text-black hover:bg-zinc-200 transition-colors py-6 text-lg font-medium">
                        Sign In
                    </Button>
                </form>
            </div>
        </div>
    );
}
