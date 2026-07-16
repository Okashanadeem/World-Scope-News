import Link from "next/link";
import { Search, Menu } from "lucide-react";
import { prisma } from "@/lib/db";
import Parser from "rss-parser";

import { MobileNav } from "./mobile-nav";

export async function SiteHeader() {
  let tickerPosts: { title: string; link: string }[] = [];
  try {
      // Use Next.js cached fetch to grab the raw XML (caches for 5 minutes)
      const res = await fetch("http://feeds.bbci.co.uk/news/world/rss.xml", { 
          next: { revalidate: 300 } 
      });
      const xmlData = await res.text();
      
      const parser = new Parser();
      const feed = await parser.parseString(xmlData);
      
      tickerPosts = feed.items.slice(0, 5).map(item => ({
          title: item.title || "Breaking News",
          link: item.link || "/"
      }));
  } catch (error) {
      
      try {
          const localPosts = await prisma.post.findMany({
              where: { status: "Published" },
              orderBy: { publishedAt: "desc" },
              take: 3,
              select: { title: true, slug: true }
          });
          tickerPosts = localPosts.map(p => ({ title: p.title, link: `/post/${p.slug}` }));
      } catch (e) {
          // DB also down
      }
  }

  return (
    <>
      {/* Breaking News Ticker */}
      <div className="bg-red-600 text-white text-xs font-bold uppercase tracking-widest py-1.5 px-4 overflow-hidden relative">
        <div className="max-w-7xl mx-auto flex items-center overflow-hidden">
            <span className="shrink-0 mr-4 bg-red-800 px-2 py-0.5 rounded-sm z-10 relative">Latest</span>
            <div className="animate-marquee flex-1 group">
                <div className="flex shrink-0 px-4">
                    {tickerPosts.length > 0 ? (
                        tickerPosts.map((post, i) => (
                            <span key={i}>
                                <Link href={post.link} className="hover:underline" target={post.link.startsWith('http') ? "_blank" : undefined}>
                                    {post.title}
                                </Link>
                                <span className="mx-6 text-red-300">•</span>
                            </span>
                        ))
                    ) : (
                        <span className="mx-6">Welcome to World Scope News. Waiting for the first breaking stories... <span className="mx-6 text-red-300">•</span></span>
                    )}
                </div>
                <div className="flex shrink-0 px-4">
                    {tickerPosts.length > 0 ? (
                        tickerPosts.map((post, i) => (
                            <span key={i + "duplicate"}>
                                <Link href={post.link} className="hover:underline" target={post.link.startsWith('http') ? "_blank" : undefined}>
                                    {post.title}
                                </Link>
                                <span className="mx-6 text-red-300">•</span>
                            </span>
                        ))
                    ) : (
                        <span className="mx-6">Welcome to World Scope News. Waiting for the first breaking stories... <span className="mx-6 text-red-300">•</span></span>
                    )}
                </div>
            </div>
        </div>
      </div>

      {/* Main Header */}
      <header className="border-b border-zinc-200 bg-white sticky top-0 z-50 shadow-sm transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <MobileNav />
            <Link href="/" className="text-3xl md:text-4xl font-black tracking-tighter uppercase">
              WORLD SCOPE <span className="text-blue-600">NEWS</span>
            </Link>
          </div>
          
          <nav className="hidden md:flex items-center gap-8 font-bold text-[13px] uppercase tracking-widest text-zinc-600">
            <Link href="/category/world" className="hover:text-blue-600 transition-colors">World</Link>
            <Link href="/category/politics" className="hover:text-blue-600 transition-colors">Politics</Link>
            <Link href="/category/technology" className="hover:text-blue-600 transition-colors">Tech</Link>
            <Link href="/category/business" className="hover:text-blue-600 transition-colors">Business</Link>
            <Link href="/category/sports" className="hover:text-blue-600 transition-colors">Sports</Link>
            <Link href="/blogs" className="hover:text-blue-600 transition-colors">Blogs</Link>
          </nav>
          
          <div className="flex items-center gap-4">
            <Link href="/search" className="text-zinc-500 hover:text-blue-600 transition-colors">
              <Search className="w-6 h-6" />
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}
