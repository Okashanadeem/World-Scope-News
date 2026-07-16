"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

export function MobileNav() {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="md:hidden">
            <button 
                onClick={() => setIsOpen(true)}
                className="p-2 -ml-2 text-zinc-600 hover:text-black transition-colors"
                aria-label="Open Menu"
            >
                <Menu className="w-6 h-6" />
            </button>

            {isOpen && (
                <div className="fixed inset-0 z-[100] bg-zinc-950 text-white flex flex-col">
                    <div className="h-20 px-4 flex items-center justify-between border-b border-zinc-800">
                        <Link href="/" className="text-3xl font-black tracking-tighter uppercase" onClick={() => setIsOpen(false)}>
                            WORLD SCOPE <span className="text-blue-500">NEWS</span>
                        </Link>
                        <button 
                            onClick={() => setIsOpen(false)}
                            className="p-2 -mr-2 text-zinc-400 hover:text-white transition-colors"
                            aria-label="Close Menu"
                        >
                            <X className="w-8 h-8" />
                        </button>
                    </div>
                    
                    <nav className="flex-1 overflow-y-auto py-8 px-6 flex flex-col gap-8 text-2xl font-black uppercase tracking-widest">
                        <Link href="/category/world" className="hover:text-blue-500 transition-colors" onClick={() => setIsOpen(false)}>World</Link>
                        <Link href="/category/politics" className="hover:text-blue-500 transition-colors" onClick={() => setIsOpen(false)}>Politics</Link>
                        <Link href="/category/technology" className="hover:text-blue-500 transition-colors" onClick={() => setIsOpen(false)}>Technology</Link>
                        <Link href="/category/business" className="hover:text-blue-500 transition-colors" onClick={() => setIsOpen(false)}>Business</Link>
                        <Link href="/category/sports" className="hover:text-blue-500 transition-colors" onClick={() => setIsOpen(false)}>Sports</Link>
                        <Link href="/blogs" className="hover:text-blue-500 transition-colors" onClick={() => setIsOpen(false)}>Blogs</Link>
                        <div className="w-full h-px bg-zinc-800 my-4" />
                        <Link href="/contact" className="hover:text-blue-500 transition-colors" onClick={() => setIsOpen(false)}>Contact Desk</Link>
                        <Link href="/search" className="hover:text-blue-500 transition-colors" onClick={() => setIsOpen(false)}>Search Archives</Link>
                    </nav>
                </div>
            )}
        </div>
    );
}
