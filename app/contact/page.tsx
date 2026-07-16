"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { sendContactMessage } from "./actions";

export default function ContactPage() {
    const [sending, setSending] = useState(false);
    const [sent, setSent] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setSending(true);
        setError("");
        
        const formData = new FormData(e.currentTarget);
        const result = await sendContactMessage(formData);
        
        if (result.success) {
            setSent(true);
        } else {
            setError(result.error || "Something went wrong.");
        }
        
        setSending(false);
    };

    return (
        <div className="min-h-screen bg-zinc-50">
            <header className="py-24 px-4 md:px-8 bg-zinc-950 text-white text-center border-b-4 border-blue-600">
                <h1 className="text-4xl md:text-6xl font-black tracking-tight mb-4 uppercase">Contact The Newsroom</h1>
                <p className="text-zinc-400 max-w-2xl mx-auto text-lg">
                    Have a tip, a story idea, or need to reach our editorial team? 
                    Submit your message securely below.
                </p>
            </header>

            <main className="max-w-3xl mx-auto px-4 md:px-8 -mt-12 pb-24 relative z-10">
                <div className="bg-white p-8 md:p-12 rounded-2xl shadow-2xl border border-zinc-100">
                    {sent ? (
                        <div className="bg-green-50 border border-green-200 text-green-900 p-8 rounded-xl flex flex-col items-center justify-center text-center">
                            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6">
                                <Send className="w-8 h-8" />
                            </div>
                            <h3 className="text-2xl font-bold mb-3">Transmission Successful</h3>
                            <p className="text-zinc-600 max-w-md">
                                Your message has been securely routed to the World Scope News editorial desk. We will review your submission promptly.
                            </p>
                            <Button 
                                className="mt-8 bg-zinc-950 hover:bg-blue-600 text-white transition-colors"
                                onClick={() => setSent(false)}
                            >
                                Submit Another Message
                            </Button>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {error && (
                                <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-sm font-medium">
                                    {error}
                                </div>
                            )}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">First Name <span className="text-red-500">*</span></label>
                                    <input required name="firstName" type="text" className="w-full bg-zinc-50 border border-zinc-200 rounded-xl p-4 outline-none focus:border-blue-600 focus:bg-white transition-all font-medium" placeholder="Jane" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">Last Name <span className="text-red-500">*</span></label>
                                    <input required name="lastName" type="text" className="w-full bg-zinc-50 border border-zinc-200 rounded-xl p-4 outline-none focus:border-blue-600 focus:bg-white transition-all font-medium" placeholder="Doe" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">Email Address <span className="text-red-500">*</span></label>
                                <input required name="email" type="email" className="w-full bg-zinc-50 border border-zinc-200 rounded-xl p-4 outline-none focus:border-blue-600 focus:bg-white transition-all font-medium" placeholder="jane@example.com" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">Department Routing <span className="text-red-500">*</span></label>
                                <select name="subject" className="w-full bg-zinc-50 border border-zinc-200 rounded-xl p-4 outline-none focus:border-blue-600 focus:bg-white transition-all font-medium appearance-none">
                                    <option value="News Tip (Confidential)">News Tip (Confidential)</option>
                                    <option value="Editorial Feedback">Editorial Feedback</option>
                                    <option value="Press / Media Inquiry">Press / Media Inquiry</option>
                                    <option value="Advertising">Advertising & Partnerships</option>
                                    <option value="General Inquiry">General Inquiry</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">Message <span className="text-red-500">*</span></label>
                                <textarea required name="message" className="w-full bg-zinc-50 border border-zinc-200 rounded-xl p-4 h-40 outline-none focus:border-blue-600 focus:bg-white transition-all resize-none font-medium" placeholder="Enter your message or news tip here..."></textarea>
                            </div>
                            <div className="pt-2">
                                <Button type="submit" disabled={sending} className="w-full bg-blue-600 hover:bg-blue-700 text-white py-6 text-lg rounded-xl font-bold uppercase tracking-widest shadow-lg shadow-blue-600/20 transition-all">
                                    {sending ? "Transmitting..." : "Submit to Newsroom"}
                                </Button>
                            </div>
                        </form>
                    )}
                </div>
            </main>
        </div>
    );
}
