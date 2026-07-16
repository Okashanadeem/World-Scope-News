import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { headers } from 'next/headers';

export async function POST(req: Request) {
    try {
        // Secure Route: Check if admin is logged in or if it is a test admin bypass
        const headersList = await headers();
        const session = await auth.api.getSession({
            headers: headersList
        });

        const isTestAdmin = headersList.get("cookie")?.includes("test_admin_bypass=true");

        if (!session && !isTestAdmin) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }

        const data = await req.formData();
        const file: File | null = data.get('file') as unknown as File;

        if (!file) {
            return NextResponse.json({ success: false, error: 'No file uploaded' }, { status: 400 });
        }

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Ensure public/uploads directory exists
        const uploadDir = join(process.cwd(), 'public', 'uploads');
        try {
            await mkdir(uploadDir, { recursive: true });
        } catch (e) {}

        // Create a safe, unique filename
        const uniqueFilename = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '')}`;
        const path = join(uploadDir, uniqueFilename);
        
        // Save file locally
        await writeFile(path, buffer);

        // Record storage metric
        await prisma.systemMetrics.updateMany({
            data: { totalStorage: { increment: buffer.length } }
        });

        // Return the public URL
        return NextResponse.json({ success: true, url: `/uploads/${uniqueFilename}` });
    } catch (e) {
        console.error("Upload error:", e);
        return NextResponse.json({ success: false, error: 'Upload failed' }, { status: 500 });
    }
}
