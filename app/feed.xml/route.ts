import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
    const baseUrl = "https://newswebsite.local";
    let posts: any[] = [];
    
    try {
        posts = await prisma.post.findMany({
            where: { status: "Published" },
            orderBy: { publishedAt: "desc" },
            take: 20,
        });
    } catch (e) {
        
    }

    const rssItemsXml = posts.map(post => `
        <item>
            <title><![CDATA[${post.title}]]></title>
            <link>${baseUrl}/post/${post.slug}</link>
            <guid>${baseUrl}/post/${post.slug}</guid>
            <pubDate>${new Date(post.publishedAt || post.createdAt).toUTCString()}</pubDate>
            <description><![CDATA[${post.subtitle || 'Read the full story online.'}]]></description>
        </item>
    `).join("");

    const rssXml = `<?xml version="1.0" encoding="UTF-8" ?>
        <rss version="2.0">
            <channel>
                <title>News Website</title>
                <link>${baseUrl}</link>
                <description>The latest news and updates.</description>
                <language>en-us</language>
                ${rssItemsXml}
            </channel>
        </rss>`;

    return new NextResponse(rssXml, {
        headers: {
            "Content-Type": "application/xml",
        },
    });
}
