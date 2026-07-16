import { prisma } from "@/lib/db";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus, Edit } from "lucide-react";
import { format } from "date-fns";
import DeleteButton from "./delete-button";

export default async function AdminPostsPage({ searchParams }: { searchParams: Promise<{ category?: string, page?: string }> }) {
    const resolvedParams = await searchParams;
    const category = resolvedParams.category || "";
    const currentPage = parseInt(resolvedParams.page || "1", 10) || 1;
    const ITEMS_PER_PAGE = 10;

    let posts: any[] = [];
    let totalPosts = 0;
    let totalPages = 0;
    let dbError = "";

    try {
        const whereClause = category ? { category: { name: category } } : {};
        
        totalPosts = await prisma.post.count({ where: whereClause });
        totalPages = Math.ceil(totalPosts / ITEMS_PER_PAGE);

        posts = await prisma.post.findMany({
            where: whereClause,
            orderBy: { createdAt: "desc" },
            include: { author: true, category: true },
            skip: (currentPage - 1) * ITEMS_PER_PAGE,
            take: ITEMS_PER_PAGE
        });
    } catch (e: any) {
        const rawMessage = e?.message || "";
        dbError = rawMessage.includes("Error querying the database:") 
            ? "Error querying the database:" + rawMessage.split("Error querying the database:")[1] 
            : rawMessage.substring(0, 200);
    }

    return (
        <div className="max-w-6xl mx-auto pb-12">
            {dbError && (
                <div className="mb-8 bg-red-950/30 border border-red-900 rounded-xl p-4 text-red-400">
                    <h2 className="font-bold text-sm mb-1">Database Not Connected (Showing Empty State)</h2>
                    <p className="font-mono text-xs truncate">{dbError}</p>
                </div>
            )}
            <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-6">
                    <h1 className="text-3xl font-bold text-white">All Posts</h1>
                    <form method="GET" className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded-lg p-1">
                        <select name="category" defaultValue={category} className="bg-transparent text-sm text-zinc-300 p-1.5 outline-none cursor-pointer">
                            <option value="">All Categories</option>
                            <option value="World">World</option>
                            <option value="Politics">Politics</option>
                            <option value="Technology">Technology</option>
                            <option value="Business">Business</option>
                            <option value="Sports">Sports</option>
                            <option value="Blog">Blog</option>
                        </select>
                        <Button type="submit" variant="secondary" size="sm" className="h-7 text-xs">Filter</Button>
                    </form>
                </div>
                <Link href="/admin/posts/new">
                    <Button className="bg-blue-600 text-white hover:bg-blue-700">
                        <Plus className="w-4 h-4 mr-2" />
                        Create New
                    </Button>
                </Link>
            </div>

            <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-zinc-800/50 border-b border-zinc-800 text-zinc-400 text-sm">
                            <th className="p-4 font-medium">Title</th>
                            <th className="p-4 font-medium">Category</th>
                            <th className="p-4 font-medium">Status</th>
                            <th className="p-4 font-medium">Author</th>
                            <th className="p-4 font-medium">Date</th>
                            <th className="p-4 font-medium text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800">
                        {posts.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="p-8 text-center text-zinc-500">
                                    No posts found. Create your first article!
                                </td>
                            </tr>
                        ) : (
                            posts.map((post) => (
                                <tr key={post.id} className="hover:bg-zinc-800/30 transition-colors">
                                    <td className="p-4 font-medium text-white">{post.title}</td>
                                    <td className="p-4 text-zinc-400">{post.category?.name || "Uncategorized"}</td>
                                    <td className="p-4">
                                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                                            post.status === 'Published' 
                                                ? 'bg-green-500/10 text-green-500 border-green-500/20' 
                                                : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                                        }`}>
                                            {post.status}
                                        </span>
                                    </td>
                                    <td className="p-4 text-zinc-400">{post.author?.name || "System"}</td>
                                    <td className="p-4 text-zinc-400">
                                        {format(new Date(post.createdAt), "MMM d, yyyy")}
                                    </td>
                                    <td className="p-4 text-right flex justify-end gap-2">
                                        <Link href={`/admin/posts/${post.id}/edit`} className="p-2 text-zinc-400 hover:text-white transition-colors bg-zinc-800 rounded-md hover:bg-zinc-700">
                                            <Edit className="w-4 h-4" />
                                        </Link>
                                        <DeleteButton id={post.id} />
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {totalPages > 1 && (
                <div className="flex justify-between items-center mt-6">
                    <p className="text-sm text-zinc-400">
                        Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, totalPosts)} of {totalPosts} posts
                    </p>
                    <div className="flex gap-2">
                        {currentPage > 1 && (
                            <Link href={`/admin/posts?page=${currentPage - 1}${category ? `&category=${category}` : ''}`}>
                                <Button variant="secondary" size="sm" className="bg-zinc-800 text-white hover:bg-zinc-700 border-zinc-700">Previous</Button>
                            </Link>
                        )}
                        {currentPage < totalPages && (
                            <Link href={`/admin/posts?page=${currentPage + 1}${category ? `&category=${category}` : ''}`}>
                                <Button variant="secondary" size="sm" className="bg-zinc-800 text-white hover:bg-zinc-700 border-zinc-700">Next</Button>
                            </Link>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
