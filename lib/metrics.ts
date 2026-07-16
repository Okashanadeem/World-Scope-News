import { prisma } from "@/lib/db";

export async function logActivity(action: string, details?: string) {
    try {
        await prisma.activityLog.create({
            data: { action, details }
        });
    } catch (e) {
        console.error("Failed to log activity:", e);
    }
}

export async function recordPostPublished() {
    const year = new Date().getFullYear();
    try {
        await prisma.yearlySummary.upsert({
            where: { year },
            update: {
                publishedPosts: { increment: 1 },
                netPosts: { increment: 1 }
            },
            create: {
                year,
                publishedPosts: 1,
                netPosts: 1
            }
        });
    } catch (e) {
        console.error("Failed to record post publish:", e);
    }
}

export async function recordPostDeleted() {
    const year = new Date().getFullYear();
    try {
        await prisma.yearlySummary.upsert({
            where: { year },
            update: {
                deletedPosts: { increment: 1 },
                netPosts: { decrement: 1 }
            },
            create: {
                year,
                deletedPosts: 1,
                netPosts: -1
            }
        });
    } catch (e) {
        console.error("Failed to record post delete:", e);
    }
}

export async function updateSystemMetrics(storageDiffBytes: number, classAOps: number, classBOps: number) {
    try {
        // Find existing record, or create a default one
        let metrics = await prisma.systemMetrics.findFirst();
        if (!metrics) {
            metrics = await prisma.systemMetrics.create({ data: {} });
        }

        await prisma.systemMetrics.update({
            where: { id: metrics.id },
            data: {
                totalStorage: { increment: storageDiffBytes },
                classAOps: { increment: classAOps },
                classBOps: { increment: classBOps }
            }
        });
    } catch (e) {
        console.error("Failed to update system metrics:", e);
    }
}
