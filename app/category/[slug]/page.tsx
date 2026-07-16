import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { prisma } from "@/lib/db";
import { formatDistanceToNow } from "date-fns";

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
    const resolvedParams = await params;
    
    let category: any = null;
    try {
        category = await prisma.category.findUnique({
            where: { slug: resolvedParams.slug },
            include: {
                posts: {
                    where: { status: "Published" },
                    orderBy: { publishedAt: "desc" },
                    include: { author: true }
                }
            }
        });
    } catch (error) {
        
    }

    if (!category) {
        category = {
            name: resolvedParams.slug.charAt(0).toUpperCase() + resolvedParams.slug.slice(1),
            posts: []
        };
    }
    
    return (
        <div className="min-h-screen bg-white text-zinc-900 flex flex-col">
            <SiteHeader />
            <header className="border-b py-6 px-4 md:px-8 bg-zinc-50">
                <div className="max-w-6xl mx-auto flex items-center justify-between">
                    <div>
                        <Link href="/" className="inline-flex items-center text-sm text-zinc-500 hover:text-black mb-4 transition-colors">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back to Home
                        </Link>
                        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">Category: {category.name}</h1>
                        <p className="text-zinc-600 mt-3 text-lg">Read the latest news and updates related to {category.name}.</p>
                    </div>
                </div>
            </header>

            <main className="max-w-6xl mx-auto px-4 md:px-8 mt-12 flex-1 w-full">
                {category.posts.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {category.posts.map((post: any) => (
                            <Link key={post.id} href={`/post/${post.slug}`} className="group block">
                                <div className="aspect-[4/3] bg-zinc-200 rounded-xl overflow-hidden mb-4 relative">
                                    {post.coverImage && (
                                        <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                                    )}
                                    <div className="absolute inset-0 bg-black/5 group-hover:bg-transparent transition-colors" />
                                </div>
                                <div className="space-y-2">
                                    <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">{category.name}</span>
                                    <h3 className="text-xl font-bold leading-tight group-hover:text-blue-600 transition-colors">
                                        {post.title}
                                    </h3>
                                    <p className="text-zinc-500 text-sm line-clamp-2">
                                        {post.subtitle}
                                    </p>
                                    <p className="text-xs text-zinc-400 mt-2">
                                        {post.publishedAt ? formatDistanceToNow(new Date(post.publishedAt), { addSuffix: true }) : 'Recently'}
                                    </p>
                                </div>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div className="py-20 text-center">
                        <p className="text-xl text-zinc-500">No articles found in this category yet.</p>
                    </div>
                )}
            </main>
            <SiteFooter />
        </div>
    );
}
