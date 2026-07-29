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
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-10">{children}</main>
      <footer className="border-t border-black/5 py-6 text-center text-sm text-black/50">
        © {new Date().getFullYear()} E-Learning System
      </footer>
    </div>
  );
}
