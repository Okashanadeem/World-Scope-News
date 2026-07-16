"use server";

import { logActivity, updateSystemMetrics } from "@/lib/metrics";

export async function logMediaUploadAction(bytes: number, filename: string) {
    await logActivity("Media Uploaded", `File: ${filename} (${(bytes / 1024 / 1024).toFixed(2)} MB)`);
    // Upload counts as 1 Class A op, storage increases
    await updateSystemMetrics(bytes, 1, 0);
    return { success: true };
}

export async function logMediaDeletedAction(bytes: number, filename: string) {
    await logActivity("Media Deleted", `File: ${filename}`);
    // Delete decreases storage, let's say it's a Class B or free op, we just decrease storage
    await updateSystemMetrics(-bytes, 0, 1);
    return { success: true };
}
