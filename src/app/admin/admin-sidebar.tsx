"use client";
import { useState } from "react";
import Link from "next/link";
import { doLogout } from "@/lib/logout-action";
import { publicLinks } from "@/app/components/site-nav";

const links = [
  { href: "/admin/dashboard", label: "แดชบอร์ด", icon: "📊" },
  { href: "/admin/units", label: "หน่วยการเรียนรู้", icon: "📚" },
  { href: "/admin/media", label: "สื่อการสอน", icon: "🎬" },
  { href: "/admin/tests", label: "แบบทดสอบ", icon: "📝" },
  { href: "/admin/scores", label: "ผลคะแนน", icon: "🏆" },
  { href: "/admin/students", label: "ข้อมูลนักศึกษา", icon: "👥" },
  { href: "/admin/news", label: "ข่าวสาร", icon: "📰" },
  { href: "/admin/preview", label: "พรีวิว (มุมมองนักเรียน)", icon: "👁️" },
];

export default function AdminSidebar({ email }: { email: string }) {
  const [open, setOpen] = useState(false);

  const sidebarContent = (
    <>
      <div className="p-4 font-bold text-lg border-b border-white/10 flex items-center justify-between">
        <span>🎓 Admin Panel</span>
        <button
          type="button"
          aria-label="ปิดเมนู"
          onClick={() => setOpen(false)}
          className="md:hidden w-8 h-8 inline-flex items-center justify-center rounded-lg hover:bg-white/10"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <nav className="p-2 space-y-1">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-white/10"
          >
            <span>{l.icon}</span>
            {l.label}
          </Link>
        ))}
      </nav>
      <div className="p-2 border-t border-white/10 mt-2 space-y-1">
        <div className="px-3 py-1 text-xs text-white/40">หน้าสาธารณะ</div>
        {publicLinks.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-white/10 text-white/70"
          >
            {l.label}
          </Link>
        ))}
      </div>
      <div className="p-2 border-t border-white/10 mt-2">
        <div className="px-3 py-2 text-xs text-white/50">{email}</div>
        <form action={doLogout}>
          <button className="w-full text-left rounded-lg px-3 py-2 text-sm hover:bg-white/10">
            🚪 ออกจากระบบ
          </button>
        </form>
      </div>
    </>
  );

  return (
    <>
      {/* แถบบนสำหรับมือถือ พร้อมปุ่มเปิดเมนู */}
      <div className="md:hidden sticky top-0 z-30 flex items-center justify-between bg-[var(--ink)] text-white px-4 py-3">
        <span className="font-bold">🎓 Admin Panel</span>
        <button
          type="button"
          aria-label="เปิดเมนู"
          onClick={() => setOpen(true)}
          className="w-9 h-9 inline-flex items-center justify-center rounded-lg hover:bg-white/10"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 6h18M3 12h18M3 18h18" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      {/* Sidebar แบบถาวรบนจอใหญ่ */}
      <aside className="hidden md:block md:w-64 bg-[var(--ink)] text-white flex-shrink-0">
        {sidebarContent}
      </aside>

      {/* Drawer แบบเลื่อนออกสำหรับมือถือ */}
      {open && (
        <div className="md:hidden fixed inset-0 z-40">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[80%] bg-[var(--ink)] text-white overflow-y-auto shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
