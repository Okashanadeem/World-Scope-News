import { MetadataRoute } from 'next';
import { prisma } from '@/lib/db';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = 'https://newswebsite.local';

    let posts: any[] = [];
    try {
        posts = await prisma.post.findMany({
            where: { status: 'Published' },
            select: { slug: true, updatedAt: true },
        });
    } catch (error) {
        
    }

    const postUrls = posts.map((post) => ({
        url: `${baseUrl}/post/${post.slug}`,
        lastModified: post.updatedAt,
        changeFrequency: 'daily' as const,
        priority: 0.7,
    }));

    return [
        {
            url: baseUrl,
            lastModified: new Date(),
            changeFrequency: 'hourly',
            priority: 1,
        },
        {
            url: `${baseUrl}/contact`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.5,
        },
        {
            url: `${baseUrl}/search`,
            lastModified: new Date(),
            changeFrequency: 'daily',
            priority: 0.8,
        },
        ...postUrls,
    ];
}
