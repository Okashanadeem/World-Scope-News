import { Search, Filter, Newspaper } from "lucide-react";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatDistanceToNow } from "date-fns";

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string, category?: string | string[], sort?: string }> }) {
    const resolvedParams = await searchParams;
    const query = resolvedParams.q || "";
    const sort = resolvedParams.sort || "newest";
    
    let categories: string[] = [];
    if (resolvedParams.category) {
        categories = Array.isArray(resolvedParams.category) ? resolvedParams.category : [resolvedParams.category];
    }

    let results: any[] = [];
    let hasSearched = query.trim().length > 0 || categories.length > 0;
    let hasError = false;

    if (hasSearched) {
        try {
            const whereClause: any = { status: "Published" };
            
            if (query.trim().length > 0) {
                whereClause.OR = [
                    { title: { contains: query, mode: 'insensitive' } },
                    { content: { contains: query, mode: 'insensitive' } },
                    { subtitle: { contains: query, mode: 'insensitive' } }
                ];
            }

            if (categories.length > 0) {
                whereClause.category = { name: { in: categories } };
            }

            let orderByClause: any = { publishedAt: "desc" };
            if (sort === "oldest") {
                orderByClause = { publishedAt: "asc" };
            }

            results = await prisma.post.findMany({
                where: whereClause,
                include: { category: true, _count: { select: { views: true } } },
                orderBy: orderByClause
            });
        } catch (error: any) {
            
            hasError = true;
        }
    }

    // Dynamic fetch of categories for the sidebar so it's not hardcoded
    let allCategories: { name: string }[] = [];
    try {
        allCategories = await prisma.category.findMany({ select: { name: true } });
    } catch(e) {}
    
    // Fallback if DB empty, and always ensure Blog is an option
    const dbCategories = allCategories.map(c => c.name);
    const availableCategories = dbCategories.length > 0 
        ? Array.from(new Set([...dbCategories, 'Blog']))
        : ['Politics', 'Technology', 'Sports', 'Business', 'World', 'Entertainment', 'Blog'];

    return (
        <form action="/search" method="GET" className="min-h-screen bg-zinc-50 flex flex-col">
            <header className="border-b-4 border-blue-600 py-16 px-4 md:px-8 bg-zinc-950 text-white">
                <div className="max-w-4xl mx-auto text-center">
                    <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-8 uppercase">Search The Archives</h1>
                    <div className="relative shadow-2xl rounded-2xl md:rounded-full bg-white flex flex-col md:flex-row items-center p-2 border-4 border-transparent focus-within:border-blue-500 transition-all gap-2 md:gap-0">
                        <div className="flex items-center w-full flex-1">
                            <Search className="w-5 h-5 md:w-6 md:h-6 text-zinc-400 ml-2 md:ml-4 mr-2 shrink-0" />
                            <input
                                type="text"
                                name="q"
                                defaultValue={query}
                                placeholder="Search by keyword..."
                                className="w-full text-base md:text-xl outline-none bg-transparent py-2 md:py-3 text-zinc-900 font-medium min-w-0"
                            />
                        </div>
                        <button type="submit" className="w-full md:w-auto shrink-0 bg-blue-600 hover:bg-blue-700 text-white px-6 md:px-8 py-3 rounded-xl md:rounded-full font-bold uppercase tracking-widest transition-colors shadow-lg shadow-blue-600/20">
                            Search
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 md:px-8 mt-12 flex flex-col md:flex-row gap-12 mb-20 flex-1 w-full">
                {/* Filters Sidebar */}
                <aside className="w-full md:w-72 shrink-0">
                    <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm md:sticky md:top-28">
                        <label htmlFor="mobile-filters-toggle" className="md:hidden flex items-center justify-between p-6 cursor-pointer hover:bg-zinc-50 transition-colors">
                            <div className="flex items-center gap-3">
                                <Filter className="w-5 h-5 text-blue-600" />
                                <h3 className="font-black text-xl uppercase tracking-tight">Filters & Sorting</h3>
                            </div>
                            <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest bg-zinc-100 px-3 py-1.5 rounded-full">Tap to Expand</span>
                        </label>
                        <input type="checkbox" id="mobile-filters-toggle" className="peer hidden" />
                        
                        <div className="hidden peer-checked:block md:block p-6 pt-0 md:pt-6 border-t border-zinc-100 md:border-t-0">
                            <div className="hidden md:flex items-center gap-3 mb-6 pb-4 border-b border-zinc-100">
                                <Filter className="w-5 h-5 text-blue-600" />
                                <h3 className="font-black text-xl uppercase tracking-tight">Filters</h3>
                            </div>
                            
                            <div className="space-y-8 mt-4 md:mt-0">
                                <div>
                                    <h4 className="font-bold text-sm text-zinc-400 uppercase tracking-widest mb-4">Categories</h4>
                                    <div className="grid grid-cols-2 md:grid-cols-1 gap-3">
                                        {availableCategories.map(cat => (
                                            <label key={cat} className="flex items-center gap-3 cursor-pointer group">
                                                <input 
                                                    type="checkbox" 
                                                    name="category" 
                                                    value={cat}
                                                    defaultChecked={categories.includes(cat)}
                                                    className="w-5 h-5 rounded border-zinc-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                                />
                                                <span className="text-zinc-700 font-medium group-hover:text-blue-600 transition-colors">{cat}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                                
                                <div>
                                    <h4 className="font-bold text-sm text-zinc-400 uppercase tracking-widest mb-4">Sort By</h4>
                                    <select 
                                        name="sort" 
                                        defaultValue={sort}
                                        className="w-full border-2 border-zinc-200 rounded-xl p-3 bg-zinc-50 outline-none focus:border-blue-600 focus:bg-white transition-all font-medium appearance-none cursor-pointer"
                                    >
                                        <option value="newest">Newest First</option>
                                        <option value="oldest">Oldest First</option>
                                    </select>
                                </div>

                                <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-600/20 text-white py-4 rounded-xl font-bold uppercase tracking-widest transition-all">
                                    Apply Filters
                                </button>
                            </div>
                        </div>
                    </div>
                </aside>

                {/* Search Results */}
                <div className="flex-1">
                    {hasSearched ? (
                        <div className="mb-8 flex items-center justify-between border-b border-zinc-200 pb-4">
                            <h2 className="text-2xl font-black uppercase tracking-tight">Search Results</h2>
                            <span className="bg-zinc-200 text-zinc-700 px-3 py-1 rounded-full text-sm font-bold">
                                {results.length} Found
                            </span>
                        </div>
                    ) : (
                        <div className="mb-8 border-b border-zinc-200 pb-4">
                            <h2 className="text-2xl font-black uppercase tracking-tight text-zinc-300">Latest News</h2>
                        </div>
                    )}
                    
                    <div className="space-y-6">
                        {results.length > 0 ? results.map((post: any) => (
                            <Link href={`/post/${post.slug}`} key={post.id} className="flex flex-col md:flex-row gap-6 group cursor-pointer bg-white p-4 rounded-2xl border border-zinc-100 shadow-sm hover:shadow-xl transition-all block">
                                <div className="w-full md:w-64 aspect-video shrink-0 bg-zinc-100 rounded-xl overflow-hidden relative">
                                    {post.coverImage ? (
                                        <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-zinc-300">
                                            <Newspaper className="w-12 h-12" />
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent group-hover:opacity-0 transition-opacity" />
                                </div>
                                <div className="space-y-3 flex-1 py-2">
                                    <span className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-2 py-1 rounded-md">
                                        {post.category?.name || "News"}
                                    </span>
                                    <h3 className="text-2xl font-black leading-tight group-hover:text-blue-600 transition-colors">
                                        {post.title}
                                    </h3>
                                    <p className="text-zinc-500 text-base line-clamp-2 leading-relaxed">
                                        {post.subtitle || "Click to read the full story and discover more details about this breaking news."}
                                    </p>
                                    <div className="text-xs text-zinc-400 mt-auto pt-2 font-bold uppercase tracking-wider flex items-center gap-4">
                                        <span>{post.publishedAt ? formatDistanceToNow(new Date(post.publishedAt), { addSuffix: true }) : 'Recently'}</span>
                                    </div>
                                </div>
                            </Link>
                        )) : hasSearched && !hasError && (
                            <div className="bg-white border-2 border-dashed border-zinc-200 rounded-3xl p-16 text-center shadow-sm">
                                <Search className="w-16 h-16 text-zinc-300 mx-auto mb-6" />
                                <h3 className="text-2xl font-black mb-3 uppercase tracking-tight">No match found</h3>
                                <p className="text-zinc-500 text-lg max-w-md mx-auto">
                                    We couldn't find any articles matching your exact criteria. Try adjusting your keywords or clearing some filters.
                                </p>
                            </div>
                        )}
                        {!hasSearched && !hasError && (
                            <div className="bg-white border border-zinc-100 rounded-3xl p-16 text-center shadow-sm flex flex-col items-center justify-center min-h-[400px]">
                                <Newspaper className="w-16 h-16 text-zinc-200 mb-6" />
                                <h3 className="text-2xl font-black mb-3 text-zinc-400 uppercase tracking-tight">Ready to search</h3>
                                <p className="text-zinc-400 text-lg max-w-md mx-auto">
                                    Enter a search query or select categories on the left to begin exploring our archives.
                                </p>
                            </div>
                        )}
                        {hasError && (
                            <div className="bg-red-50 border border-red-100 rounded-3xl p-16 text-center shadow-sm flex flex-col items-center justify-center min-h-[400px]">
                                <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-6">
                                    <span className="text-2xl font-bold">!</span>
                                </div>
                                <h3 className="text-2xl font-black mb-3 text-red-600 uppercase tracking-tight">Service Unavailable</h3>
                                <p className="text-red-500/80 text-lg max-w-md mx-auto">
                                    We couldn't retrieve the search results at this time. Please try again in a few moments.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </form>
    );
}
