import Link from "next/link";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex-1 flex flex-col">
      <nav className="border-b border-black/5 bg-white/70 backdrop-blur sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/" className="font-bold text-lg" style={{ color: "var(--teal)" }}>
            🎓 E-Learning
          </Link>
          <div className="flex gap-4 text-sm">
            <Link href="/about" className="hover:underline">เกี่ยวกับ</Link>
            <Link href="/guide" className="hover:underline">คู่มือ</Link>
            <Link href="/news" className="hover:underline">ข่าวสาร</Link>
            <Link href="/contact" className="hover:underline">ติดต่อ</Link>
            <Link href="/" className="btn-primary !py-1.5 !px-3 text-sm">เข้าสู่ระบบ</Link>
          </div>
        </div>
      </nav>
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-10">{children}</main>
      <footer className="border-t border-black/5 py-6 text-center text-sm text-black/50">
        © {new Date().getFullYear()} E-Learning System
      </footer>
    </div>
  );
}
