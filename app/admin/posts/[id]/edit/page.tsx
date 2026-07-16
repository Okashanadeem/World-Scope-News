import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import EditPostForm from "./edit-form";

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = await params;
    const post = await prisma.post.findUnique({
        where: { id: resolvedParams.id },
        include: { category: true }
    });

    if (!post) {
        notFound();
    }

    return <EditPostForm post={post} />;
}
