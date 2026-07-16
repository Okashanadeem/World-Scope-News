"use client";

import { BarChart3, TrendingUp, Users, Eye } from "lucide-react";

export default function AnalyticsPage() {
    return (
        <div className="max-w-6xl mx-auto pb-12">
            <h1 className="text-3xl font-bold text-white mb-8">Analytics Overview</h1>
            
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                {[
                    { label: "Total Views", value: "2.4M", icon: Eye, color: "text-blue-500" },
                    { label: "Unique Visitors", value: "850K", icon: Users, color: "text-green-500" },
                    { label: "Bounce Rate", value: "42%", icon: TrendingUp, color: "text-red-500" },
                    { label: "Avg. Session", value: "3m 45s", icon: BarChart3, color: "text-purple-500" },
                ].map((stat, i) => (
                    <div key={i} className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <p className="text-zinc-400 text-sm font-medium">{stat.label}</p>
                                <h3 className="text-3xl font-bold text-white mt-1">{stat.value}</h3>
                            </div>
                            <div className="bg-zinc-800 p-3 rounded-lg">
                                <stat.icon className={`w-6 h-6 ${stat.color}`} />
                            </div>
                        </div>
                        <div className="text-sm text-zinc-500 flex items-center">
                            <span className="text-green-500 font-medium mr-2">+12.5%</span> from last month
                        </div>
                    </div>
                ))}
            </div>

            {/* Charts Placeholder */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 h-96 flex flex-col">
                    <h3 className="text-lg font-bold text-white mb-6">Traffic Over Time</h3>
                    <div className="flex-1 bg-zinc-800/50 rounded-lg border border-dashed border-zinc-700 flex items-center justify-center">
                        <span className="text-zinc-500 font-medium">Line Chart Visualization</span>
                    </div>
                </div>
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 h-96 flex flex-col">
                    <h3 className="text-lg font-bold text-white mb-6">Top Categories</h3>
                    <div className="flex-1 bg-zinc-800/50 rounded-lg border border-dashed border-zinc-700 flex items-center justify-center">
                        <span className="text-zinc-500 font-medium">Pie Chart Visualization</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
