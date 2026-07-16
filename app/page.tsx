import Link from "next/link";
import { ArrowRight, Flame } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { prisma } from "@/lib/db";
import { formatDistanceToNow } from "date-fns";

import { Prisma } from "@prisma/client";

export const revalidate = 60; // Revalidate every 60 seconds

type PostWithDetails = Prisma.PostGetPayload<{
  include: { category: true; author: true }
}>;

type TrendingPost = Prisma.PostGetPayload<{
  include: { category: true; _count: { select: { views: true } } }
}>;

export default async function Home() {
  let posts: PostWithDetails[] = [];
  let trendingPosts: TrendingPost[] = [];

  try {
      // Fetch latest published posts (excluding blogs)
      posts = await prisma.post.findMany({
        where: { 
          status: "Published",
          NOT: { category: { name: "Blog" } }
        },
        orderBy: { publishedAt: "desc" },
        take: 8,
        include: {
          category: true,
          author: true,
        }
      });

      // Fetch trending posts (order by views count, excluding blogs)
      trendingPosts = await prisma.post.findMany({
        where: { 
          status: "Published",
          NOT: { category: { name: "Blog" } }
        },
        orderBy: { views: { _count: "desc" } },
        take: 5,
        include: { 
            category: true,
            _count: { select: { views: true } }
        }
      });
  } catch (error) {
      console.error("Failed to fetch homepage posts:", error);
  }

  const heroPost = posts[0];
  const featuredPosts = posts.slice(1, 3);
  const latestPosts = posts.slice(3, 7);

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 flex flex-col">
      <SiteHeader />

      <main className="max-w-7xl mx-auto px-4 md:px-8 py-10 space-y-16 flex-1 w-full">
        
        {/* HERO SECTION */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 group relative overflow-hidden rounded-2xl shadow-lg h-full min-h-[400px]">
            {heroPost ? (
              <Link href={`/post/${heroPost.slug}`} className="block h-full w-full">
                <div className="absolute inset-0 bg-zinc-800">
                  {heroPost.coverImage && (
                    <img src={heroPost.coverImage} alt={heroPost.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                </div>
                <div className="absolute bottom-0 left-0 p-8 w-full">
                  <span className="bg-blue-600 text-white text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-sm mb-4 inline-block">
                    {heroPost.category?.name || "News"}
                  </span>
                  <h2 className="text-3xl md:text-5xl font-extrabold text-white leading-tight mb-3 group-hover:underline decoration-4 underline-offset-4">
                    {heroPost.title}
                  </h2>
                  <p className="text-zinc-200 line-clamp-2 md:text-lg">
                    {heroPost.subtitle || "Read the full story..."}
                  </p>
                </div>
              </Link>
            ) : (
              <div className="flex items-center justify-center h-full bg-zinc-200 border-2 border-dashed border-zinc-400 rounded-2xl">
                <p className="text-zinc-500 font-medium">Publish an article to see it here</p>
              </div>
            )}
          </div>

          <div className="lg:col-span-4 flex flex-col gap-6">
            {featuredPosts.length > 0 ? featuredPosts.map((post: any) => (
              <Link href={`/post/${post.slug}`} key={post.id} className="flex-1 group relative overflow-hidden rounded-2xl shadow-md min-h-[200px]">
                 <div className="absolute inset-0 bg-zinc-800">
                   {post.coverImage && (
                     <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                   )}
                   <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent" />
                 </div>
                 <div className="absolute bottom-0 p-5 w-full">
                    <span className="text-blue-400 font-bold text-xs uppercase tracking-widest block mb-2">
                      {post.category?.name || "News"}
                    </span>
                    <h3 className="text-xl font-bold text-white group-hover:text-blue-300 transition-colors leading-tight">
                      {post.title}
                    </h3>
                 </div>
              </Link>
            )) : (
              [1, 2].map(i => (
                <div key={i} className="flex-1 bg-zinc-200 border-2 border-dashed border-zinc-400 rounded-2xl flex items-center justify-center min-h-[200px]">
                  <p className="text-zinc-500 font-medium text-sm">More articles will appear here</p>
                </div>
              ))
            )}
          </div>
        </section>

        {/* LATEST NEWS & TRENDING */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Latest News */}
          <div className="lg:col-span-8">
            <div className="flex items-center justify-between mb-8 border-b-2 border-black pb-2">
              <h2 className="text-3xl font-black uppercase tracking-tight">Latest News</h2>
              <Link href="/search" className="text-sm font-bold flex items-center text-blue-600 hover:text-blue-800 transition">
                View All <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </div>

            <div className="space-y-8">
              {latestPosts.length > 0 ? latestPosts.map((post: any) => (
                <article key={post.id} className="flex flex-col md:flex-row gap-6 group">
                  <Link href={`/post/${post.slug}`} className="w-full md:w-64 aspect-[4/3] bg-zinc-200 rounded-xl overflow-hidden shrink-0 relative block">
                     {post.coverImage && (
                       <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                     )}
                     <div className="absolute inset-0 bg-black/5 group-hover:bg-transparent transition-colors" />
                  </Link>
                  <div className="flex flex-col justify-center">
                    <span className="text-sm font-bold text-blue-600 uppercase tracking-widest mb-2">
                      {post.category?.name || "News"}
                    </span>
                    <Link href={`/post/${post.slug}`}>
                      <h3 className="text-2xl font-extrabold leading-tight mb-3 group-hover:text-blue-600 transition-colors">
                        {post.title}
                      </h3>
                    </Link>
                    <p className="text-zinc-600 line-clamp-2 mb-3">
                      {post.subtitle || "Click to read more about this topic..."}
                    </p>
                    <div className="text-xs text-zinc-500 font-medium">
                      By {post.author?.name || "Editorial Team"} • {post.publishedAt ? formatDistanceToNow(new Date(post.publishedAt), { addSuffix: true }) : 'Recently'}
                    </div>
                  </div>
                </article>
              )) : (
                <p className="text-zinc-500 italic">No additional news articles found.</p>
              )}
            </div>
          </div>

          {/* Trending */}
          <aside className="lg:col-span-4">
            <div className="flex items-center gap-2 mb-8 border-b-2 border-red-600 pb-2">
              <Flame className="w-6 h-6 text-red-600" />
              <h2 className="text-2xl font-black uppercase tracking-tight text-red-600">Trending Now</h2>
            </div>
            
            <div className="flex flex-col divide-y divide-zinc-200">
              {trendingPosts.length > 0 ? trendingPosts.map((post: any, i: number) => (
                <Link href={`/post/${post.slug}`} key={post.id} className="py-5 flex gap-4 group items-center">
                  <span className="text-4xl font-black text-zinc-200 group-hover:text-red-100 transition-colors">{i + 1}</span>
                  <div>
                    <h4 className="font-bold leading-tight group-hover:text-red-600 transition-colors">
                      {post.title}
                    </h4>
                    <span className="text-xs text-zinc-500 mt-2 block font-medium">
                      {post.category?.name || "News"} • {post._count.views} Views
                    </span>
                  </div>
                </Link>
              )) : (
                <p className="text-zinc-500 italic py-4">Trending articles will appear here as they gain views.</p>
              )}
            </div>
          </aside>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
