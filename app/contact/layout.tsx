import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export default function ContactLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen bg-white text-zinc-900 flex flex-col">
            <SiteHeader />
            {children}
            <SiteFooter />
        </div>
    );
}
