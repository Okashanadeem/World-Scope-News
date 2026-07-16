import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { headers } from 'next/headers';
import { PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { r2Client, BUCKET_NAME } from '@/lib/r2';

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

        const { filename, contentType } = await req.json();

        if (!filename) {
            return NextResponse.json({ success: false, error: 'Filename is required' }, { status: 400 });
        }

        // Create a safe, unique filename
        const uniqueFilename = `${Date.now()}-${filename.replace(/[^a-zA-Z0-9.-]/g, '')}`;

        const command = new PutObjectCommand({
            Bucket: BUCKET_NAME,
            Key: uniqueFilename,
            ContentType: contentType || 'application/octet-stream',
        });

        // The presigned URL expires in 3600 seconds (1 hour)
        const presignedUrl = await getSignedUrl(r2Client, command, { expiresIn: 3600 });

        const r2PublicUrl = process.env.NEXT_PUBLIC_R2_PUBLIC_URL;
        const publicUrl = r2PublicUrl 
            ? `${r2PublicUrl.replace(/\/$/, '')}/${uniqueFilename}` 
            : `/${uniqueFilename}`;

        return NextResponse.json({ 
            success: true, 
            presignedUrl, 
            url: publicUrl 
        });

    } catch (e) {
        console.error("Presign error:", e);
        return NextResponse.json({ success: false, error: 'Failed to generate presigned URL' }, { status: 500 });
    }
}
