import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { prisma } from "@/lib/db";
import { formatDistanceToNow } from "date-fns";
import { Newspaper } from "lucide-react";

export const revalidate = 60; // Revalidate every 60 seconds

export default async function BlogsPage() {
  let posts: any[] = [];

  try {
      // Fetch latest published blogs
      posts = await prisma.post.findMany({
        where: { status: "Published", category: { name: "Blog" } },
        orderBy: { publishedAt: "desc" },
        take: 50,
        include: {
          category: true,
          author: true,
        }
      });
  } catch (error) {
      
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 flex flex-col">
      <SiteHeader />

      <main className="max-w-5xl mx-auto px-4 md:px-8 py-12 flex-1 w-full">
        
        <header className="mb-12 text-center border-b border-zinc-200 pb-8">
            <h1 className="text-4xl md:text-5xl font-black tracking-tight uppercase mb-4">Latest Blogs</h1>
            <p className="text-zinc-500 text-lg max-w-2xl mx-auto">Explore all of our latest articles, news stories, and insights in one place.</p>
        </header>

        <section className="space-y-8">
            {posts.length > 0 ? posts.map((post: any) => (
            <article key={post.id} className="flex flex-col md:flex-row gap-6 group bg-white p-4 rounded-2xl border border-zinc-100 shadow-sm hover:shadow-xl transition-all block">
                <Link href={`/post/${post.slug}`} className="w-full md:w-72 aspect-video bg-zinc-100 rounded-xl overflow-hidden shrink-0 relative block">
                    {post.coverImage ? (
                    <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    ) : (
                    <div className="w-full h-full flex items-center justify-center text-zinc-300">
                        <Newspaper className="w-12 h-12" />
                    </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent group-hover:opacity-0 transition-opacity" />
                </Link>
                <div className="flex flex-col justify-center flex-1 py-2">
                <span className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-2 py-1 rounded-md w-fit mb-3">
                    {post.category?.name || "News"}
                </span>
                <Link href={`/post/${post.slug}`}>
                    <h3 className="text-2xl font-black leading-tight mb-3 group-hover:text-blue-600 transition-colors">
                    {post.title}
                    </h3>
                </Link>
                <p className="text-zinc-500 text-base line-clamp-2 leading-relaxed mb-4">
                    {post.subtitle || "Click to read the full story and discover more details about this topic."}
                </p>
                <div className="text-xs text-zinc-400 mt-auto font-bold uppercase tracking-wider flex items-center gap-4">
                    <span>{post.publishedAt ? formatDistanceToNow(new Date(post.publishedAt), { addSuffix: true }) : 'Recently'}</span>
                </div>
                </div>
            </article>
            )) : (
            <div className="bg-white border-2 border-dashed border-zinc-200 rounded-3xl p-16 text-center shadow-sm">
                <Newspaper className="w-16 h-16 text-zinc-300 mx-auto mb-6" />
                <h3 className="text-2xl font-black mb-3 uppercase tracking-tight">No blogs yet</h3>
                <p className="text-zinc-500 text-lg max-w-md mx-auto">
                    Check back later for exciting new content!
                </p>
            </div>
            )}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
