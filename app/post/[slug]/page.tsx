import Link from "next/link";
import { notFound } from "next/navigation";
import { Share2, Clock, Eye, MessageSquare, Globe, MessageCircle, UserCircle } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { prisma } from "@/lib/db";
import { format } from "date-fns";
import { Metadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const resolvedParams = await params;
    try {
        const post = await prisma.post.findUnique({ where: { slug: resolvedParams.slug } });
        if (post) {
            return {
                title: `${post.title} - World Scope News`,
                description: post.subtitle || `Read ${post.title} on World Scope News.`,
                openGraph: {
                    title: post.title,
                    description: post.subtitle || `Read ${post.title} on World Scope News.`,
                    type: 'article',
                    publishedTime: post.publishedAt ? post.publishedAt.toISOString() : undefined,
                    authors: ['World Scope News'],
                    images: post.coverImage ? [post.coverImage] : [],
                },
                twitter: {
                    card: 'summary_large_image',
                    title: post.title,
                    description: post.subtitle || `Read ${post.title} on World Scope News.`,
                    images: post.coverImage ? [post.coverImage] : [],
                }
            };
        }
    } catch (e) {
        // Fallback if DB disconnected
    }
    return { title: 'Article Not Found' };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
    const resolvedParams = await params;
    
    let post: any = null;
    let relatedPosts: any[] = [];

    try {
        // Fetch the post
        post = await prisma.post.findUnique({
            where: { slug: resolvedParams.slug },
            include: {
                author: true,
                category: true,
                tags: {
                    include: { tag: true }
                },
                _count: {
                    select: { views: true }
                }
            }
        });

        if (post) {
            // Increment views by creating a new view record
            await prisma.view.create({
                data: { postId: post.id }
            });

            // Fetch related posts (same category, excluding current)
            relatedPosts = await prisma.post.findMany({
                where: { 
                    categoryId: post.categoryId,
                    id: { not: post.id },
                    status: "Published"
                },
                take: 2,
                select: { slug: true, title: true, coverImage: true }
            });
        }
    } catch (error) {
        
    }

    if (!post) {
        notFound();
    }

    return (
        <div className="min-h-screen bg-white text-zinc-900 flex flex-col">
            <SiteHeader />

            <main className="max-w-4xl mx-auto px-4 md:px-8 mt-12 flex-1 w-full">
                {/* Article Header */}
                <header className="mb-10 text-left">
                    {post.category && (
                        <span className="text-sm font-bold text-blue-600 uppercase tracking-widest mb-4 inline-block">
                            {post.category.name}
                        </span>
                    )}
                    <h1 className="text-4xl md:text-6xl font-black leading-tight mb-6">
                        {post.title}
                    </h1>
                    {post.subtitle && (
                        <p className="text-xl text-zinc-500 mb-8 max-w-2xl mx-auto">
                            {post.subtitle}
                        </p>
                    )}
                    
                    <div className="flex flex-wrap items-center justify-start gap-4 md:gap-6 text-zinc-500 text-sm font-medium border-y py-4">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-zinc-200 flex items-center justify-center text-xs font-bold text-black uppercase">
                                W
                            </div>
                            <span className="text-black">World Scope News</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" /> 
                            {post.publishedAt ? format(new Date(post.publishedAt), "MMM d, yyyy 'at' h:mm a") : 'Recently'}
                        </div>
                    </div>
                </header>

                {/* Hero Media */}
                {post.videoUrl ? (
                    <div className="aspect-video bg-black rounded-2xl w-full mb-12 shadow-xl relative overflow-hidden">
                        {post.videoUrl.includes("youtube.com") || post.videoUrl.includes("youtu.be") ? (
                            <iframe 
                                src={post.videoUrl.replace("watch?v=", "embed/").replace("youtu.be/", "youtube.com/embed/")} 
                                className="w-full h-full" 
                                allowFullScreen 
                            />
                        ) : (
                            <video src={post.videoUrl} controls className="w-full h-full object-cover" />
                        )}
                    </div>
                ) : post.coverImage && (
                    <div className="aspect-video bg-zinc-800 rounded-2xl w-full mb-12 shadow-xl relative overflow-hidden">
                         <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover" />
                         <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                    </div>
                )}

                {/* Content Layout */}
                <div className="flex justify-center">
                    {/* Article Content */}
                    <article className="prose prose-lg prose-zinc max-w-4xl w-full flex-1 overflow-hidden break-words">
                        {/* We use a simple div with dangerouslySetInnerHTML since content is markdown/html */}
                        <div dangerouslySetInnerHTML={{ __html: post.content || "" }} />
                    </article>
                </div>

                {/* Tags */}
                {post.tags.length > 0 && (
                    <div className="mt-12 flex items-center gap-3 border-t pt-8">
                        <span className="font-bold text-zinc-700">Tags:</span>
                        {post.tags.map((t: any) => (
                            <Link key={t.tagId} href={`/tag/${t.tag.slug}`} className="bg-zinc-100 text-zinc-600 px-3 py-1 rounded-full text-sm font-bold uppercase tracking-wider hover:bg-zinc-200 transition-colors">
                                {t.tag.name}
                            </Link>
                        ))}
                    </div>
                )}



                {/* Related Articles */}
                <section className="mt-16 border-t pt-12">
                    <h3 className="text-2xl font-bold mb-8 uppercase tracking-tight">Related Articles</h3>
                    {relatedPosts.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {relatedPosts.map((rp) => (
                                <Link href={`/post/${rp.slug}`} key={rp.slug} className="group cursor-pointer block">
                                    <div className="aspect-[16/9] bg-zinc-200 rounded-xl overflow-hidden mb-4 relative">
                                        {rp.coverImage && (
                                            <img src={rp.coverImage} alt={rp.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                                        )}
                                        <div className="absolute inset-0 bg-black/5 group-hover:bg-transparent transition-colors" />
                                    </div>
                                    <h4 className="text-xl font-bold leading-tight group-hover:text-blue-600 transition-colors">
                                        {rp.title}
                                    </h4>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="bg-zinc-50 border-2 border-dashed border-zinc-200 rounded-2xl p-12 text-center">
                            <p className="text-zinc-500 font-medium">There is no other related post at the moment.</p>
                        </div>
                    )}
                </section>
            </main>
            <SiteFooter />
        </div>
    );
}
