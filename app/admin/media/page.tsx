"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { UploadCloud, Image as ImageIcon, FileVideo, Trash2 } from "lucide-react";

export default function MediaLibrary() {
    const [uploading, setUploading] = useState(false);
    const [mediaItems, setMediaItems] = useState<any[]>([]);

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;
        setUploading(true);
        
        // Upload all selected files
        for (let i = 0; i < e.target.files.length; i++) {
            const file = e.target.files[i];

            try {
                // 1. Get presigned URL
                const presignRes = await fetch("/api/upload/presign", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ filename: file.name, contentType: file.type }),
                    credentials: "include"
                });
                const presignData = await presignRes.json();
                
                if (!presignData.success) {
                    throw new Error(presignData.error || "Failed to get presigned URL");
                }

                // 2. Upload directly to Cloudflare R2
                const uploadRes = await fetch(presignData.presignedUrl, {
                    method: "PUT",
                    body: file,
                    headers: {
                        "Content-Type": file.type
                    }
                });

                if (uploadRes.ok) {
                    // Add new item to state
                    setMediaItems(prev => [{
                        id: Date.now().toString() + i,
                        name: file.name,
                        type: file.type,
                        size: (file.size / 1024).toFixed(1) + " KB",
                        url: presignData.url
                    }, ...prev]);
                } else {
                    console.error("Upload to R2 failed for", file.name);
                }
            } catch (err) {
                console.error("Error uploading", file.name, err);
            }
        }
        
        setUploading(false);
        // Reset the input so the same files can be uploaded again if needed
        e.target.value = "";
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-white">Media Library</h2>
                    <p className="text-zinc-400 text-sm">Manage images, videos, and files stored in Cloudflare R2.</p>
                </div>
                <div>
                    <input
                        type="file"
                        id="media-upload"
                        className="hidden"
                        onChange={handleUpload}
                        accept="image/*,video/*"
                        multiple
                    />
                    <label 
                        htmlFor="media-upload"
                        className={`inline-flex items-center justify-center rounded-md text-sm font-medium h-10 px-4 py-2 bg-white text-black hover:bg-zinc-200 cursor-pointer transition-colors ${uploading ? 'opacity-50 pointer-events-none' : ''}`}
                    >
                        <UploadCloud className="w-4 h-4 mr-2" />
                        {uploading ? "Uploading..." : "Upload Media"}
                    </label>
                </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {mediaItems.map(item => (
                    <div key={item.id} className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 flex flex-col items-center justify-center aspect-square hover:border-zinc-700 transition-colors cursor-pointer relative group">
                        <button 
                            onClick={async (e) => {
                                e.stopPropagation();
                                setMediaItems(prev => prev.filter(m => m.id !== item.id));
                                const { logMediaDeletedAction } = await import("./actions");
                                // We don't have exact bytes for fake items easily without parsing size, 
                                // so we approximate or use 1MB default if missing
                                await logMediaDeletedAction(1024 * 1024, item.name);
                            }}
                            className="absolute top-2 right-2 p-1 bg-red-900/80 text-red-200 hover:text-white rounded opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                            <Trash2 className="w-3 h-3" />
                        </button>
                        {item.type.startsWith("image") ? (
                            <ImageIcon className="w-10 h-10 text-zinc-500 mb-2 group-hover:text-zinc-300 transition-colors" />
                        ) : (
                            <FileVideo className="w-10 h-10 text-zinc-500 mb-2 group-hover:text-zinc-300 transition-colors" />
                        )}
                        <span className="text-xs text-zinc-300 text-center truncate w-full">{item.name}</span>
                        <span className="text-[10px] text-zinc-500 mt-1">{item.size}</span>
                    </div>
                ))}
                
                {/* Empty Upload Dropzone */}
                <label htmlFor="media-upload" className="border-2 border-dashed border-zinc-800 rounded-lg p-4 flex flex-col items-center justify-center aspect-square hover:border-zinc-600 hover:bg-zinc-900/50 transition-all cursor-pointer">
                    <UploadCloud className="w-8 h-8 text-zinc-600 mb-2" />
                    <span className="text-xs text-zinc-500 font-medium">Drop files here</span>
                </label>
            </div>
        </div>
    );
}
