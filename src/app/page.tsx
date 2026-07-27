import Link from "next/link";
import { adminLogin } from "./login-actions";
import LoginTabs from "./login-tabs";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ err?: string }>;
}) {
  const session = await auth();
  if (session?.user.role === "admin") redirect("/admin/dashboard");
  if (session?.user.role === "student") redirect("/student/dashboard");

  const { err } = await searchParams;

  return (
    <div className="flex-1 flex flex-col">
      <nav className="border-b border-black/5 bg-white/70 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <span className="font-bold text-lg" style={{ color: "var(--teal)" }}>
            🎓 E-Learning
          </span>
          <div className="hidden md:flex gap-4 text-sm">
            <Link href="/about" className="hover:underline">เกี่ยวกับ</Link>
            <Link href="/guide" className="hover:underline">คู่มือ</Link>
            <Link href="/news" className="hover:underline">ข่าวสาร</Link>
            <Link href="/contact" className="hover:underline">ติดต่อ</Link>
          </div>
        </div>
      </nav>

      <div className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md card p-8">
          <div className="text-center mb-6">
            <div className="text-4xl mb-2">🎓</div>
            <h1 className="text-2xl font-bold">E-Learning</h1>
            <p className="text-sm text-black/60">ระบบสื่อการสอนออนไลน์</p>
          </div>

          {err && (
            <div className="mb-4 rounded-lg bg-rose-50 text-rose-700 px-3 py-2 text-sm">
              อีเมลหรือรหัสผ่านไม่ถูกต้อง
            </div>
          )}

          <LoginTabs adminLoginAction={adminLogin} />
        </div>
      </div>
    </div>
  );
}
