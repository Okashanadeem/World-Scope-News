import { prisma } from "@/lib/db";
import { format } from "date-fns";
import { 
    Activity, 
    HardDrive, 
    TrendingUp, 
    FileText, 
    Trash2, 
    Database, 
    CloudLightning, 
    AlertCircle,
    HelpCircle
} from "lucide-react";
import { 
    R2_PRICING, 
    calculateMonthlyR2Cost, 
    calculateYearlyProjection, 
    simulateCost, 
    bytesToGB,
    formatCurrency 
} from "@/lib/r2-calculator";

export default async function StatisticsPage() {
    const currentYear = new Date().getFullYear();
    
    let yearlySummaries: any[] = [];
    let currentSummary: any = { publishedPosts: 0, deletedPosts: 0, netPosts: 0, storageUsed: 0 };
    let metrics: any = { totalStorage: 0, classAOps: 0, classBOps: 0 };
    let activities: any[] = [];
    let postsThisMonth = 0;
    let deletedThisMonthActivity = 0;

    let dbError = "";
    try {
        yearlySummaries = await prisma.yearlySummary.findMany({ orderBy: { year: 'desc' } });
        currentSummary = yearlySummaries.find(s => s.year === currentYear) || currentSummary;
        metrics = await prisma.systemMetrics.findFirst() || metrics;
        activities = await prisma.activityLog.findMany({ orderBy: { createdAt: 'desc' }, take: 100 });

        const startOfMonth = new Date(currentYear, new Date().getMonth(), 1);
        postsThisMonth = await prisma.post.count({ where: { createdAt: { gte: startOfMonth } } });
        deletedThisMonthActivity = await prisma.activityLog.count({ where: { action: "Deleted Post", createdAt: { gte: startOfMonth } } });
    } catch (e: any) {
        const rawMessage = e?.message || "";
        dbError = rawMessage.includes("Error querying the database:") 
            ? "Error querying the database:" + rawMessage.split("Error querying the database:")[1] 
            : rawMessage.substring(0, 200);
    }

    const monthlyCost = calculateMonthlyR2Cost(metrics.totalStorage, metrics.classAOps, metrics.classBOps);
    const yearlyCost = calculateYearlyProjection(monthlyCost);
    const storageGB = bytesToGB(metrics.totalStorage);
    const storageUsagePercent = Math.min((storageGB / R2_PRICING.FREE_STORAGE_GB) * 100, 100);

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-12">
            {dbError && (
                <div className="bg-red-950/30 border border-red-900 rounded-xl p-4 text-red-400">
                    <h2 className="font-bold text-sm mb-1">Database Not Connected (Showing Fallback Metrics)</h2>
                    <p className="font-mono text-xs truncate">{dbError}</p>
                </div>
            )}
            <div>
                <h1 className="text-3xl font-bold text-white mb-2">Statistics & Cost</h1>
                <p className="text-zinc-400">Track operations, storage usage, and intelligent cost projections.</p>
            </div>

            {/* Current Year Overview */}
            <section>
                <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-blue-500" /> Current Year Overview ({currentYear})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
                    <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl">
                        <p className="text-sm text-zinc-400 mb-1">Total Published</p>
                        <p className="text-3xl font-black text-white">{currentSummary.publishedPosts}</p>
                    </div>
                    <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl">
                        <p className="text-sm text-zinc-400 mb-1">Total Deleted</p>
                        <p className="text-3xl font-black text-red-400">{currentSummary.deletedPosts}</p>
                    </div>
                    <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl">
                        <p className="text-sm text-zinc-400 mb-1">Net Active</p>
                        <p className="text-3xl font-black text-green-400">{currentSummary.netPosts}</p>
                    </div>
                    <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl">
                        <p className="text-sm text-zinc-400 mb-1">Published This Month</p>
                        <p className="text-3xl font-black text-white">{postsThisMonth}</p>
                    </div>
                    <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl">
                        <p className="text-sm text-zinc-400 mb-1">Deleted This Month</p>
                        <p className="text-3xl font-black text-red-400">{deletedThisMonthActivity}</p>
                    </div>
                </div>
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Storage Insights */}
                <section>
                    <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                        <HardDrive className="w-5 h-5 text-purple-500" /> Storage Usage
                    </h2>
                    <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
                        <div className="p-6">
                            <div className="flex justify-between items-end mb-2">
                                <div>
                                    <p className="text-3xl font-black text-white">{storageGB.toFixed(2)} GB</p>
                                    <p className="text-sm text-zinc-400">Used of {R2_PRICING.FREE_STORAGE_GB} GB Free Tier</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xl font-bold text-white">{storageUsagePercent.toFixed(1)}%</p>
                                </div>
                            </div>
                            <div className="w-full h-3 bg-zinc-800 rounded-full overflow-hidden">
                                <div 
                                    className={`h-full rounded-full ${storageUsagePercent > 90 ? 'bg-red-500' : 'bg-purple-500'}`} 
                                    style={{ width: `${storageUsagePercent}%` }}
                                />
                            </div>
                        </div>
                    </div>
                </section>

                {/* Cloudflare R2 Cost Calculator */}
                <section>
                    <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                        <CloudLightning className="w-5 h-5 text-yellow-500" /> R2 Cost Calculator
                    </h2>
                    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
                        <div className="space-y-4">
                            <div className="flex justify-between items-center pb-4 border-b border-zinc-800">
                                <div>
                                    <p className="font-bold text-white">Storage Remaining (Free Tier)</p>
                                    <p className="text-xs text-zinc-400">{Math.max(0, R2_PRICING.FREE_STORAGE_GB - storageGB).toFixed(2)} GB left out of {R2_PRICING.FREE_STORAGE_GB} GB</p>
                                </div>
                                <p className="font-mono text-zinc-300">{formatCurrency(calculateMonthlyR2Cost(metrics.totalStorage, 0, 0))}</p>
                            </div>
                            <div className="flex justify-between items-center pb-4 border-b border-zinc-800">
                                <div className="relative group flex flex-col cursor-help">
                                    <div className="flex items-center gap-1.5">
                                        <p className="font-bold text-white">Class A Ops Remaining</p>
                                        <HelpCircle className="w-3.5 h-3.5 text-zinc-500" />
                                    </div>
                                    <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block w-72 p-3 bg-zinc-800 text-xs text-zinc-300 rounded-lg shadow-2xl z-10 border border-zinc-700">
                                        <strong className="text-white">Class A (Heavy / Write Actions)</strong><br />
                                        These are state-changing operations like uploading a new image, creating a new bucket, or updating file metadata. They are more "expensive" to perform.
                                    </div>
                                    <p className="text-xs text-zinc-400">{Math.max(0, R2_PRICING.FREE_CLASS_A_OPS - metrics.classAOps).toLocaleString()} left out of {R2_PRICING.FREE_CLASS_A_OPS.toLocaleString()}</p>
                                </div>
                                <p className="font-mono text-zinc-300">{formatCurrency(calculateMonthlyR2Cost(0, metrics.classAOps, 0))}</p>
                            </div>
                            <div className="flex justify-between items-center pb-4 border-b border-zinc-800">
                                <div className="relative group flex flex-col cursor-help">
                                    <div className="flex items-center gap-1.5">
                                        <p className="font-bold text-white">Class B Ops Remaining</p>
                                        <HelpCircle className="w-3.5 h-3.5 text-zinc-500" />
                                    </div>
                                    <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block w-72 p-3 bg-zinc-800 text-xs text-zinc-300 rounded-lg shadow-2xl z-10 border border-zinc-700">
                                        <strong className="text-white">Class B (Light / Read Actions)</strong><br />
                                        These are read-only operations like a user viewing an image or reading a file on your website. They are cheaper and you get a massive 10 million free per month.
                                    </div>
                                    <p className="text-xs text-zinc-400">{Math.max(0, R2_PRICING.FREE_CLASS_B_OPS - metrics.classBOps).toLocaleString()} left out of {R2_PRICING.FREE_CLASS_B_OPS.toLocaleString()}</p>
                                </div>
                                <p className="font-mono text-zinc-300">{formatCurrency(calculateMonthlyR2Cost(0, 0, metrics.classBOps))}</p>
                            </div>
                            <div className="flex justify-between items-center pt-2">
                                <p className="text-lg font-black text-white">Estimated Monthly Cost</p>
                                <p className="text-2xl font-black text-green-400">{formatCurrency(monthlyCost)}</p>
                            </div>
                        </div>
                    </div>
                </section>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Cost Projections */}
                <section>
                    <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                        <AlertCircle className="w-5 h-5 text-orange-500" /> Future Projections
                    </h2>
                    <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-zinc-950 border-b border-zinc-800 text-zinc-400">
                                <tr>
                                    <th className="p-4 font-semibold">Scenario</th>
                                    <th className="p-4 font-semibold text-right">Est. Monthly Cost</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-800">
                                <tr>
                                    <td className="p-4 text-white">If current usage continues</td>
                                    <td className="p-4 text-right font-mono text-zinc-300">{formatCurrency(monthlyCost)}</td>
                                </tr>
                                <tr>
                                    <td className="p-4 text-white">If traffic and storage doubles</td>
                                    <td className="p-4 text-right font-mono text-zinc-300">{formatCurrency(simulateCost(metrics.totalStorage, metrics.classAOps, metrics.classBOps, 2))}</td>
                                </tr>
                                <tr>
                                    <td className="p-4 text-white">If storage reaches 25 GB</td>
                                    <td className="p-4 text-right font-mono text-orange-400">
                                        {formatCurrency(simulateCost(metrics.totalStorage, metrics.classAOps, metrics.classBOps, 1, 25 * 1024 * 1024 * 1024))}
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </section>

                {/* Recent Activity */}
                <section>
                    <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                        <Activity className="w-5 h-5 text-emerald-500" /> Recent Activity Log
                    </h2>
                    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 max-h-[350px] overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-700 scrollbar-track-transparent">
                        {activities.length === 0 ? (
                            <p className="text-zinc-500 p-4 text-center">No recent activity found.</p>
                        ) : (
                            <div className="space-y-4">
                                {activities.map(activity => (
                                    <div key={activity.id} className="flex justify-between items-start border-b border-zinc-800/50 last:border-0 pb-4 last:pb-0">
                                        <div>
                                            <p className="font-bold text-white">{activity.action}</p>
                                            {activity.details && <p className="text-xs text-zinc-400 mt-1">{activity.details}</p>}
                                        </div>
                                        <p className="text-xs text-zinc-500 whitespace-nowrap ml-4">
                                            {format(new Date(activity.createdAt), "MMM d, HH:mm")}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </section>
            </div>

            {/* Yearly History */}
            <section>
                <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                    <Database className="w-5 h-5 text-indigo-500" /> Yearly History
                </h2>
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-x-auto max-h-[400px] overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-700 scrollbar-track-transparent">
                    <table className="w-full text-left text-sm min-w-[600px] relative">
                        <thead className="bg-zinc-950 border-b border-zinc-800 text-zinc-400 sticky top-0 z-10 shadow-sm">
                            <tr>
                                <th className="p-4 font-semibold">Year</th>
                                <th className="p-4 font-semibold text-right">Published Posts</th>
                                <th className="p-4 font-semibold text-right">Deleted Posts</th>
                                <th className="p-4 font-semibold text-right">Net Posts</th>
                                <th className="p-4 font-semibold text-right">Storage Used</th>
                                <th className="p-4 font-semibold text-right">Est. R2 Cost</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-800">
                            {yearlySummaries.map(summary => (
                                <tr key={summary.year} className="hover:bg-zinc-800/50 transition-colors">
                                    <td className="p-4 font-bold text-white">{summary.year}</td>
                                    <td className="p-4 text-right text-zinc-300">{summary.publishedPosts}</td>
                                    <td className="p-4 text-right text-red-400">{summary.deletedPosts}</td>
                                    <td className="p-4 text-right text-green-400">{summary.netPosts}</td>
                                    <td className="p-4 text-right text-zinc-300">{bytesToGB(summary.storageUsed).toFixed(2)} GB</td>
                                    <td className="p-4 text-right font-mono text-zinc-300">{formatCurrency(summary.estimatedR2Cost)}</td>
                                </tr>
                            ))}
                            {yearlySummaries.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="p-8 text-center text-zinc-500">
                                        No historical data available.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
}
