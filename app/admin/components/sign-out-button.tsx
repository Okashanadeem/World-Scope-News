"use client";

import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export function SignOutButton() {
    const router = useRouter();

    const handleSignOut = async () => {
        // Just clear the test cookie in case it's set
        document.cookie = "test_admin_bypass=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        await authClient.signOut();
        router.push("/login");
    };

    return (
        <button 
            onClick={handleSignOut}
            className="flex w-full items-center gap-3 px-3 py-2 mt-auto rounded-md hover:bg-red-950/50 text-red-400 hover:text-red-300 transition-colors"
        >
            <LogOut className="w-5 h-5" />
            <span>Sign Out</span>
        </button>
    );
}
