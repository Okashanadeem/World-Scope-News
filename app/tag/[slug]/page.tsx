import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Hash } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { prisma } from "@/lib/db";
import { formatDistanceToNow } from "date-fns";

export default async function TagPage({ params }: { params: Promise<{ slug: string }> }) {
    const resolvedParams = await params;
    
    let tag: any = null;
    try {
        tag = await prisma.tag.findUnique({
            where: { slug: resolvedParams.slug },
            include: {
                posts: {
                    include: {
                        post: {
                            include: { category: true }
                        }
                    }
                }
            }
        });
    } catch (error) {
        
    }

    if (!tag) {
        tag = {
            name: resolvedParams.slug,
            posts: []
        };
    }

    // Filter to only published posts and sort by date
    const publishedPosts = tag.posts
        .map((p: any) => p.post)
        .filter((post: any) => post.status === "Published")
        .sort((a: any, b: any) => {
            const dateA = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
            const dateB = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
            return dateB - dateA;
        });
    
    return (
        <div className="min-h-screen bg-white text-zinc-900 flex flex-col">
            <SiteHeader />
            <header className="border-b py-6 px-4 md:px-8 bg-zinc-50">
                <div className="max-w-6xl mx-auto">
                    <Link href="/" className="inline-flex items-center text-sm text-zinc-500 hover:text-black mb-4 transition-colors">
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Home
                    </Link>
                    <div className="flex items-center gap-3">
                        <div className="bg-zinc-200 p-3 rounded-full">
                            <Hash className="w-6 h-6 text-zinc-700" />
                        </div>
                        <h1 className="text-4xl font-extrabold tracking-tight">{tag.name}</h1>
                    </div>
                </div>
            </header>

            <main className="max-w-6xl mx-auto px-4 md:px-8 mt-12 flex-1 w-full">
                {publishedPosts.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {publishedPosts.map((post: any) => (
                            <Link href={`/post/${post.slug}`} key={post.id} className="group block">
                                <div className="aspect-video bg-zinc-200 rounded-xl overflow-hidden mb-4 relative">
                                    {post.coverImage && (
                                        <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                                    )}
                                    <div className="absolute inset-0 bg-black/5 group-hover:bg-transparent transition-colors" />
                                </div>
                                <div className="space-y-2">
                                    <h3 className="text-lg font-bold leading-tight group-hover:text-blue-600 transition-colors">
                                        {post.title}
                                    </h3>
                                    <p className="text-zinc-500 text-sm line-clamp-2">
                                        {post.subtitle}
                                    </p>
                                    <p className="text-xs text-zinc-400 mt-2">
                                        {post.category?.name} • {post.publishedAt ? formatDistanceToNow(new Date(post.publishedAt), { addSuffix: true }) : 'Recently'}
                                    </p>
                                </div>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div className="py-20 text-center">
                        <p className="text-xl text-zinc-500">No articles found with this tag yet.</p>
                    </div>
                )}
            </main>
            <SiteFooter />
        </div>
    );
}
