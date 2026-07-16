"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Calendar, Image as ImageIcon, Save, CheckCircle } from "lucide-react";
import { useRouter } from "next/navigation";

import { savePostAction } from "../actions";

export default function PostEditor() {
    const router = useRouter();
    const [title, setTitle] = useState("");
    const [subtitle, setSubtitle] = useState("");
    const [content, setContent] = useState("");
    const [category, setCategory] = useState("World");
    const [publishDate, setPublishDate] = useState("");
    const [coverImage, setCoverImage] = useState("");
    const [videoUrl, setVideoUrl] = useState("");
    const [isSaving, setIsSaving] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploading(true);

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

            // 2. Upload file directly to Cloudflare R2
            const uploadRes = await fetch(presignData.presignedUrl, {
                method: "PUT",
                body: file,
                headers: {
                    "Content-Type": file.type
                }
            });

            if (uploadRes.ok) {
                if (file.type.startsWith("video/")) {
                    setVideoUrl(presignData.url);
                    setCoverImage("");
                } else {
                    setCoverImage(presignData.url);
                    setVideoUrl("");
                }
            } else {
                alert("Upload to R2 failed.");
            }
        } catch (err) {
            console.error(err);
            alert("Error uploading file.");
        }
        setIsUploading(false);
    };

    const handleSave = async () => {
        setIsSaving(true);
        const result = await savePostAction({
            title: title || "Untitled Post",
            subtitle,
            content,
            status: "Published",
            category,
            publishDate,
            coverImage,
            videoUrl
        });
        
        if (result.success) {
            alert(`Saved successfully as Published!`);
            router.push("/admin/posts");
        } else {
            alert(`Failed to save. Ensure database is connected.`);
        }
        setIsSaving(false);
    };

    const insertMarkdown = (prefix: string, suffix: string = "") => {
        if (!textareaRef.current) return;
        const start = textareaRef.current.selectionStart;
        const end = textareaRef.current.selectionEnd;
        const text = textareaRef.current.value;
        const before = text.substring(0, start);
        const selected = text.substring(start, end);
        const after = text.substring(end, text.length);
        
        setContent(before + prefix + selected + suffix + after);
        
        setTimeout(() => {
            textareaRef.current!.focus();
            textareaRef.current!.setSelectionRange(start + prefix.length, end + prefix.length);
        }, 0);
    };

    return (
        <div className="max-w-5xl mx-auto pb-12">
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-3xl font-bold text-white">Create New Post</h1>
                <div className="flex gap-3">
                    <Button disabled={isSaving} onClick={handleSave} className="bg-white text-black hover:bg-zinc-200">
                        <CheckCircle className="w-4 h-4 mr-2" />
                        {isSaving ? "Saving..." : "Publish"}
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Editor */}
                <div className="lg:col-span-2 space-y-6">
                    <input
                        type="text"
                        placeholder="Post Title..."
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="w-full bg-transparent text-5xl font-extrabold text-white placeholder-zinc-700 outline-none"
                    />
                    <input
                        type="text"
                        placeholder="Subtitle (Optional)..."
                        value={subtitle}
                        onChange={(e) => setSubtitle(e.target.value)}
                        className="w-full bg-transparent text-2xl text-zinc-400 placeholder-zinc-700 outline-none"
                    />
                    
                    <div className="min-h-[500px] bg-zinc-900 border border-zinc-800 rounded-xl p-4">
                        <div className="border-b border-zinc-800 pb-2 mb-4 flex gap-2">
                            <Button onClick={() => insertMarkdown("<strong>", "</strong>")} variant="ghost" size="sm" className="text-zinc-400 hover:text-white">B</Button>
                            <Button onClick={() => insertMarkdown("<em>", "</em>")} variant="ghost" size="sm" className="text-zinc-400 hover:text-white">I</Button>
                            <Button onClick={() => insertMarkdown("<h1>", "</h1>")} variant="ghost" size="sm" className="text-zinc-400 hover:text-white">H1</Button>
                            <Button onClick={() => insertMarkdown("<h2>", "</h2>")} variant="ghost" size="sm" className="text-zinc-400 hover:text-white">H2</Button>
                            <Button onClick={() => insertMarkdown("<blockquote>", "</blockquote>")} variant="ghost" size="sm" className="text-zinc-400 hover:text-white">Quote</Button>
                        </div>
                        <textarea
                            ref={textareaRef}
                            placeholder="Write your story here... (HTML tags supported like <strong>, <p>, <h1>)"
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            className="w-full h-[400px] bg-transparent text-zinc-300 placeholder-zinc-700 outline-none resize-none font-mono text-sm leading-relaxed"
                        />
                    </div>
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
                        <h3 className="text-lg font-medium text-white mb-4">Publishing</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm text-zinc-400 mb-2">Category</label>
                                <select 
                                    value={category} 
                                    onChange={(e) => setCategory(e.target.value)}
                                    className="w-full bg-zinc-800 border border-zinc-700 text-white rounded-lg p-2.5 outline-none focus:border-zinc-500"
                                >
                                    <option value="World">World</option>
                                    <option value="Politics">Politics</option>
                                    <option value="Technology">Technology</option>
                                    <option value="Business">Business</option>
                                    <option value="Sports">Sports</option>
                                    <option value="Blog">Blog</option>
                                </select>
                            </div>
                            
                            <div>
                                <label className="block text-sm text-zinc-400 mb-2">Custom Publish Date</label>
                                <div className="relative">
                                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-zinc-500" />
                                    <input
                                        type="datetime-local"
                                        value={publishDate}
                                        onChange={(e) => setPublishDate(e.target.value)}
                                        className="w-full bg-zinc-800 border border-zinc-700 text-white rounded-lg pl-10 p-2.5 outline-none focus:border-zinc-500"
                                    />
                                </div>
                                <p className="text-xs text-zinc-500 mt-2">Leave blank to use current time.</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
                        <h3 className="text-lg font-medium text-white mb-4">Media</h3>
                        
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm text-zinc-400 mb-2">Cover Media (Upload Image or Video)</label>
                                {coverImage ? (
                                    <div className="relative group rounded-lg overflow-hidden border border-zinc-700 bg-zinc-800">
                                        <img src={coverImage} alt="Cover" className="w-full h-48 object-cover" />
                                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Button variant="destructive" size="sm" onClick={() => setCoverImage("")}>Remove Image</Button>
                                        </div>
                                    </div>
                                ) : videoUrl ? (
                                    <div className="relative group rounded-lg overflow-hidden border border-zinc-700 bg-zinc-800">
                                        <video src={videoUrl} controls className="w-full h-48 object-cover" />
                                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Button variant="destructive" size="sm" onClick={() => setVideoUrl("")}>Remove Video</Button>
                                        </div>
                                    </div>
                                ) : (
                                    <label className="border-2 border-dashed border-zinc-700 rounded-lg p-8 flex flex-col items-center justify-center cursor-pointer hover:border-zinc-500 hover:bg-zinc-800/50 transition-colors">
                                        <ImageIcon className="w-8 h-8 text-zinc-500 mb-2" />
                                        <span className="text-sm text-zinc-400 font-bold mb-1">{isUploading ? "Uploading to your server..." : "Click to Upload File"}</span>
                                        <span className="text-xs text-zinc-500">Supports JPG, PNG, MP4</span>
                                        <input type="file" className="hidden" accept="image/*,video/mp4,video/webm" onChange={handleUpload} disabled={isUploading} />
                                    </label>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
