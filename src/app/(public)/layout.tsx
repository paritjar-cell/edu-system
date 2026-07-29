import Link from "next/link";
import SiteNav from "@/app/components/site-nav";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex-1 flex flex-col">
      <nav className="relative border-b border-black/5 bg-white/70 backdrop-blur sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/" className="font-bold text-lg" style={{ color: "var(--teal)" }}>
            🎓 E-Learning
          </Link>
          <SiteNav showLoginButton />
        </div>
      </nav>
      <div className="max-w-6xl mx-auto w-full px-4 pt-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-black/60 hover:text-[var(--teal)] transition"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          กลับหน้าแรก
        </Link>
      </div>
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-10">{children}</main>
      <footer className="border-t border-black/5 py-6 text-center text-sm text-black/50">
        © {new Date().getFullYear()} E-Learning System
      </footer>
    </div>
  );
}
