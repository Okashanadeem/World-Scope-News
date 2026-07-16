import { r2Client, BUCKET_NAME } from "@/lib/r2";
import { PutObjectCommand } from "@aws-sdk/client-s3";

export async function uploadMedia(file: File) {
    // Basic media optimization logic (concept)
    let processedFile = file;
    if (file.type.startsWith("image/")) {
        // e.g., pass through Sharp to compress and convert to WebP
        // processedFile = await optimizeImage(file);
    }

    const buffer = Buffer.from(await processedFile.arrayBuffer());
    const key = `uploads/${Date.now()}-${processedFile.name.replace(/\s+/g, "-")}`;

    const command = new PutObjectCommand({
        Bucket: BUCKET_NAME,
        Key: key,
        Body: buffer,
        ContentType: processedFile.type,
    });

    await r2Client.send(command);

    // Return the public URL
    const publicUrl = `${process.env.NEXT_PUBLIC_R2_PUBLIC_URL}/${key}`;
    return {
        url: publicUrl,
        key: key,
        filename: processedFile.name,
        type: processedFile.type,
        size: processedFile.size,
    };
}
