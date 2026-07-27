import Link from "next/link";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { doLogout } from "@/lib/logout-action";

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session) redirect("/");
  if (session.user.role === "admin") {
    // อนุญาตเฉพาะแอดมินที่เข้าผ่านโหมดพรีวิว (ตรวจสอบเพิ่มเติมในแต่ละหน้า)
    return <div className="flex-1 flex flex-col">{children}</div>;
  }

  return (
    <div className="flex-1 flex flex-col">
      <nav className="border-b border-black/5 bg-white/70 backdrop-blur sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/student/dashboard" className="font-bold text-lg" style={{ color: "var(--teal)" }}>
            🎓 E-Learning
          </Link>
          <div className="flex items-center gap-4 text-sm">
            <Link href="/student/dashboard" className="hover:underline">หน้าหลัก</Link>
            <Link href="/student/results" className="hover:underline">ผลการเรียน</Link>
            <span className="text-black/40 hidden md:inline">{session.user.email}</span>
            <form action={doLogout}>
              <button className="btn-outline !py-1.5 !px-3 text-sm">ออกจากระบบ</button>
            </form>
          </div>
        </div>
      </nav>
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">{children}</main>
    </div>
  );
}
