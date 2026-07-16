import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="bg-zinc-950 text-white pt-20 pb-10 border-t-4 border-blue-600">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 mb-16">
          <div className="md:col-span-6">
            <Link href="/" className="text-3xl font-black tracking-tighter text-white block mb-6 uppercase">
              WORLD SCOPE <span className="text-blue-500">NEWS</span>
            </Link>
            <p className="text-zinc-400 text-sm leading-relaxed max-w-md">
              The world's most trusted source for breaking news, deep analysis, and investigative journalism. We bring the stories that matter directly to you.
            </p>
          </div>
          
          <div className="md:col-span-3">
            <h4 className="font-bold uppercase tracking-widest text-sm mb-6 text-zinc-100">Sections</h4>
            <ul className="space-y-3 text-zinc-400 text-sm font-medium">
              <li><Link href="/category/politics" className="hover:text-blue-400 transition-colors">Politics</Link></li>
              <li><Link href="/category/technology" className="hover:text-blue-400 transition-colors">Technology</Link></li>
              <li><Link href="/category/business" className="hover:text-blue-400 transition-colors">Business</Link></li>
              <li><Link href="/category/sports" className="hover:text-blue-400 transition-colors">Sports</Link></li>
              <li><Link href="/category/entertainment" className="hover:text-blue-400 transition-colors">Entertainment</Link></li>
            </ul>
          </div>
          
          <div className="md:col-span-3">
            <h4 className="font-bold uppercase tracking-widest text-sm mb-6 text-zinc-100">Company</h4>
            <ul className="space-y-3 text-zinc-400 text-sm font-medium">
              <li><Link href="/contact" className="hover:text-blue-400 transition-colors">Contact Us</Link></li>
              <li><Link href="/search" className="hover:text-blue-400 transition-colors">Advanced Search</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-zinc-800 pt-8 text-center md:text-left">
            <p className="text-zinc-500 text-xs font-medium">
              &copy; {new Date().getFullYear()} World Scope News. All rights reserved.
            </p>
        </div>
      </div>
    </footer>
  );
}
