"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { logActivity, recordPostPublished, recordPostDeleted } from "@/lib/metrics";
import { unlink } from "fs/promises";
import { join } from "path";

export async function savePostAction(data: {
    title: string;
    subtitle: string;
    content: string;
    status: string;
    publishDate: string;
    coverImage: string;
    videoUrl: string;
    category?: string;
}) {
    // Generate simple slug
    const slug = data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

    // The Logic: If user selected a custom publishDate, parse it.
    // Otherwise, default to exactly right now.
    let finalPublishedAt: Date | null = new Date();
    
    if (data.publishDate) {
        // This ensures if the admin selects "Jan 1, 2023", the post will explicitly say "1 year ago"
        finalPublishedAt = new Date(data.publishDate);
    } else if (data.status === "Draft") {
        finalPublishedAt = null; // Drafts don't have a publish date
    }

    try {
        await prisma.post.create({
            data: {
                title: data.title,
                slug: slug,
                subtitle: data.subtitle,
                content: data.content,
                status: data.status,
                coverImage: data.coverImage,
                videoUrl: data.videoUrl,
                publishedAt: finalPublishedAt,
                // Automatically connect to the first admin user in the DB
                author: {
                    connectOrCreate: {
                        where: { email: "admin@system.local" },
                        create: { name: "System Admin", email: "admin@system.local", emailVerified: true }
                    }
                },
                // Connect or create category if provided
                ...(data.category ? {
                    category: {
                        connectOrCreate: {
                            where: { slug: data.category.toLowerCase().replace(/[^a-z0-9]+/g, '-') },
                            create: { 
                                name: data.category, 
                                slug: data.category.toLowerCase().replace(/[^a-z0-9]+/g, '-') 
                            }
                        }
                    }
                } : {})
            }
        });
        
        await logActivity("Published Post", `Title: ${data.title}`);
        await recordPostPublished();
        
        revalidatePath("/");
        revalidatePath("/admin/posts");
        return { success: true };
    } catch (error) {
        console.error("Failed to save post:", error);
        return { success: false, error: "Database error" };
    }
}

export async function deletePostAction(id: string) {
    try {
        const post = await prisma.post.findUnique({ where: { id } });
        if (!post) return { success: false, error: "Post not found" };

        // Delete physical files
        const deleteFile = async (url: string | null) => {
            if (url && url.startsWith("/uploads/")) {
                const filePath = join(process.cwd(), "public", url);
                try { await unlink(filePath); } catch (e) { console.error("Failed to delete file:", e); }
            }
        };

        await deleteFile(post.coverImage);
        await deleteFile(post.videoUrl);

        await prisma.post.delete({
            where: { id }
        });
        
        await logActivity("Deleted Post", `Title: ${post.title}`);
        await recordPostDeleted();
        
        revalidatePath("/admin/posts");
        revalidatePath("/");
        return { success: true };
    } catch (error) {
        console.error("Failed to delete post:", error);
        return { success: false, error: "Database error" };
    }
}

export async function updatePostAction(id: string, data: {
    title: string;
    subtitle: string;
    content: string;
    status: string;
    publishDate: string;
    coverImage: string;
    videoUrl: string;
    category?: string;
}) {
    // Generate simple slug
    const slug = data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

    let finalPublishedAt: Date | null = new Date();
    if (data.publishDate) {
        finalPublishedAt = new Date(data.publishDate);
    } else if (data.status === "Draft") {
        finalPublishedAt = null;
    }

    try {
        await prisma.post.update({
            where: { id },
            data: {
                title: data.title,
                slug: slug,
                subtitle: data.subtitle,
                content: data.content,
                status: data.status,
                coverImage: data.coverImage,
                videoUrl: data.videoUrl,
                publishedAt: finalPublishedAt,
                ...(data.category ? {
                    category: {
                        connectOrCreate: {
                            where: { slug: data.category.toLowerCase().replace(/[^a-z0-9]+/g, '-') },
                            create: { 
                                name: data.category, 
                                slug: data.category.toLowerCase().replace(/[^a-z0-9]+/g, '-') 
                            }
                        }
                    }
                } : {
                    category: { disconnect: true }
                })
            }
        });
        
        await logActivity("Updated Post", `Title: ${data.title}`);
        
        revalidatePath("/");
        revalidatePath("/admin/posts");
        return { success: true };
    } catch (error) {
        console.error("Failed to update post:", error);
        return { success: false, error: "Database error" };
    }
}
