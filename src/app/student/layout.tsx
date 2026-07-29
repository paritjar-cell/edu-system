import Link from "next/link";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import StudentNav from "./student-nav";

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session) redirect("/");
  if (session.user.role === "admin") {
    // อนุญาตเฉพาะแอดมินที่เข้าผ่านโหมดพรีวิว (ตรวจสอบเพิ่มเติมในแต่ละหน้า)
    return <div className="flex-1 flex flex-col">{children}</div>;
  }

  return (
    <div className="flex-1 flex flex-col">
      <nav className="relative border-b border-black/5 bg-white/70 backdrop-blur sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/student/dashboard" className="font-bold text-lg" style={{ color: "var(--teal)" }}>
            🎓 E-Learning
          </Link>
          <StudentNav email={session.user.email ?? ""} />
        </div>
      </nav>
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">{children}</main>
    </div>
  );
}
