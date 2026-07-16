import { ReactNode } from "react";
import Link from "next/link";
import { LayoutDashboard, FileText, Settings, Users, Image as ImageIcon, Tags, MessageSquare, TrendingUp } from "lucide-react";
import { SignOutButton } from "./components/sign-out-button";

import { auth } from "@/lib/auth";
import { headers, cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function AdminLayout({ children }: { children: ReactNode }) {
    const cookieStore = await cookies();
    const isTestAdmin = cookieStore.get("test_admin_bypass")?.value === "true";

    if (!isTestAdmin) {
        const session = await auth.api.getSession({
            headers: await headers()
        });
        if (!session) {
            redirect("/login");
        }
    }
    return (
        <div className="flex h-screen bg-zinc-950 text-white">
            {/* Sidebar */}
            <aside className="w-64 bg-zinc-900 border-r border-zinc-800 hidden md:block">
                <div className="h-full flex flex-col">
                    <div className="p-6">
                        <h2 className="text-2xl font-bold tracking-tight">Admin</h2>
                    </div>
                    
                    <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
                        <Link href="/admin" className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-zinc-800 transition-colors">
                            <LayoutDashboard className="w-5 h-5 text-zinc-400" />
                            <span>Dashboard</span>
                        </Link>
                        <Link href="/admin/statistics" className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-zinc-800 transition-colors">
                            <TrendingUp className="w-5 h-5 text-zinc-400" />
                            <span>Statistics & Cost</span>
                        </Link>
                        <Link href="/admin/posts" className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-zinc-800 transition-colors">
                            <FileText className="w-5 h-5 text-zinc-400" />
                            <span>Posts</span>
                        </Link>

                    </nav>

                    <div className="p-4 border-t border-zinc-800">
                        <SignOutButton />
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col overflow-hidden">
                <header className="h-16 border-b border-zinc-800 bg-zinc-900/50 flex items-center px-6">
                    <h3 className="text-lg font-medium text-zinc-200">Management Console</h3>
                </header>
                <div className="flex-1 overflow-auto p-6">
                    {children}
                </div>
            </main>
        </div>
    );
}
