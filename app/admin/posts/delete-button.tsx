"use client";

import { Trash2 } from "lucide-react";
import { deletePostAction } from "./actions";

export default function DeleteButton({ id }: { id: string }) {
    const handleDelete = async () => {
        if (window.confirm("Are you sure you want to delete this post? This action cannot be undone.")) {
            const result = await deletePostAction(id);
            if (!result.success) {
                alert("Failed to delete post: " + result.error);
            }
        }
    };

    return (
        <button onClick={handleDelete} className="p-2 text-red-400 hover:text-red-300 transition-colors bg-red-950 rounded-md hover:bg-red-900">
            <Trash2 className="w-4 h-4" />
        </button>
    );
}
