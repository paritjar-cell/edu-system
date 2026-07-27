import Link from "next/link";
import { requireAdmin } from "@/lib/guards";
import { doLogout } from "@/lib/logout-action";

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

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();

  return (
    <div className="flex-1 flex flex-col md:flex-row">
      <aside className="md:w-64 bg-[var(--ink)] text-white flex-shrink-0">
        <div className="p-4 font-bold text-lg border-b border-white/10">🎓 Admin Panel</div>
        <nav className="p-2 space-y-1">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-white/10"
            >
              <span>{l.icon}</span>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="p-2 border-t border-white/10 mt-2">
          <div className="px-3 py-2 text-xs text-white/50">{session.user.email}</div>
          <form action={doLogout}>
            <button className="w-full text-left rounded-lg px-3 py-2 text-sm hover:bg-white/10">
              🚪 ออกจากระบบ
            </button>
          </form>
        </div>
      </aside>
      <main className="flex-1 min-w-0">{children}</main>
    </div>
  );
}
