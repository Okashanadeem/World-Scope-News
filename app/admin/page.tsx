import { authClient } from "@/lib/auth-client";
import { prisma } from "@/lib/db";
import { FileText, Users, Eye, TrendingUp, Database, Cloud, CheckCircle, XCircle } from "lucide-react";
import { S3Client, HeadBucketCommand } from '@aws-sdk/client-s3';

async function checkR2Connection() {
    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    const accessKeyId = process.env.CLOUDFLARE_R2_ACCESS_KEY_ID;
    const secretAccessKey = process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY;
    const bucketName = process.env.CLOUDFLARE_R2_BUCKET_NAME;
    
    if (!accountId || !accessKeyId || !secretAccessKey || !bucketName) {
        return { connected: false, error: "Missing R2 credentials in .env" };
    }
    
    try {
        const s3 = new S3Client({
            region: 'auto',
            endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
            credentials: { accessKeyId, secretAccessKey },
        });
        await s3.send(new HeadBucketCommand({ Bucket: bucketName }));
        return { connected: true, error: null };
    } catch (e: any) {
        return { connected: false, error: e.name === 'NotFound' ? 'Bucket not found' : e.message };
    }
}

export default async function AdminDashboard() {
    let postCount = 0;
    let userCount = 0;
    let totalViews = 0;

    let dbError = "";
    try {
        postCount = await prisma.post.count();
        userCount = await prisma.user.count();
        totalViews = await prisma.view.count();
    } catch (e: any) {
        const rawMessage = e?.message || "";
        dbError = rawMessage.includes("Error querying the database:") 
            ? "Error querying the database:" + rawMessage.split("Error querying the database:")[1] 
            : rawMessage.substring(0, 200);
    }

    const r2Status = await checkR2Connection();

    return (
        <div className="max-w-6xl mx-auto pb-12">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-white">Dashboard Overview</h1>
            </div>

            {/* System Status Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                {/* Database Status */}
                <div className={`p-6 rounded-xl border ${!dbError ? 'bg-emerald-950/20 border-emerald-900/50' : 'bg-red-950/20 border-red-900/50'}`}>
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <div className={`p-3 rounded-lg ${!dbError ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
                                <Database className="w-6 h-6" />
                            </div>
                            <h3 className="font-bold text-white text-lg">Database</h3>
                        </div>
                        {!dbError ? <CheckCircle className="w-6 h-6 text-emerald-500" /> : <XCircle className="w-6 h-6 text-red-500" />}
                    </div>
                    {!dbError ? (
                        <p className="text-emerald-400 text-sm">Connected successfully to Supabase PostgreSQL.</p>
                    ) : (
                        <p className="text-red-400 text-sm font-mono truncate">{dbError}</p>
                    )}
                </div>

                {/* Cloudflare R2 Status */}
                <div className={`p-6 rounded-xl border ${r2Status.connected ? 'bg-blue-950/20 border-blue-900/50' : 'bg-red-950/20 border-red-900/50'}`}>
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <div className={`p-3 rounded-lg ${r2Status.connected ? 'bg-blue-500/10 text-blue-500' : 'bg-red-500/10 text-red-500'}`}>
                                <Cloud className="w-6 h-6" />
                            </div>
                            <h3 className="font-bold text-white text-lg">Cloudflare R2</h3>
                        </div>
                        {r2Status.connected ? <CheckCircle className="w-6 h-6 text-blue-500" /> : <XCircle className="w-6 h-6 text-red-500" />}
                    </div>
                    {r2Status.connected ? (
                        <p className="text-blue-400 text-sm">Connected successfully to bucket "{process.env.CLOUDFLARE_R2_BUCKET_NAME}".</p>
                    ) : (
                        <p className="text-red-400 text-sm font-mono truncate">{r2Status.error}</p>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-blue-500/10 text-blue-500 rounded-lg">
                            <FileText className="w-6 h-6" />
                        </div>
                    </div>
                    <h3 className="text-3xl font-bold text-white mb-1">{postCount}</h3>
                    <p className="text-zinc-500 text-sm font-medium">Total Articles</p>
                </div>

                <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-purple-500/10 text-purple-500 rounded-lg">
                            <Eye className="w-6 h-6" />
                        </div>
                    </div>
                    <h3 className="text-3xl font-bold text-white mb-1">{totalViews}</h3>
                    <p className="text-zinc-500 text-sm font-medium">Total Views</p>
                </div>
            </div>
            
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-8">
                <h3 className="text-xl font-bold text-white mb-2">Welcome to the Command Center</h3>
                <p className="text-zinc-400">
                    Use the sidebar on the left to manage your articles, categories, media, and users. 
                    The dashboard gives you a high-level overview of your World Scope News performance.
                </p>
            </div>
        </div>
    );
}
