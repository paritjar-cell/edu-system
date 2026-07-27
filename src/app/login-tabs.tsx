"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";

export default function LoginTabs({
  adminLoginAction,
}: {
  adminLoginAction: (formData: FormData) => Promise<void>;
}) {
  const [tab, setTab] = useState<"admin" | "student">("admin");
  const [showPw, setShowPw] = useState(false);

  return (
    <div>
      <div className="grid grid-cols-2 gap-2 mb-6 rounded-lg bg-black/5 p-1">
        <button
          type="button"
          onClick={() => setTab("admin")}
          className={`rounded-md py-2 text-sm font-medium transition ${
            tab === "admin" ? "bg-white shadow text-[var(--teal)]" : "text-black/50"
          }`}
        >
          🛡️ แอดมิน
        </button>
        <button
          type="button"
          onClick={() => setTab("student")}
          className={`rounded-md py-2 text-sm font-medium transition ${
            tab === "student" ? "bg-white shadow text-[var(--teal)]" : "text-black/50"
          }`}
        >
          🎓 นักเรียน
        </button>
      </div>

      {tab === "admin" ? (
        <form action={adminLoginAction} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">อีเมล</label>
            <input type="email" name="email" required className="input" placeholder="อีเมลของคุณ" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">รหัสผ่าน</label>
            <div className="relative">
              <input
                type={showPw ? "text" : "password"}
                name="password"
                required
                className="input pr-16"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-black/50"
              >
                {showPw ? "ซ่อน" : "แสดง"}
              </button>
            </div>
          </div>
          <button type="submit" className="btn-primary w-full">
            เข้าสู่ระบบ →
          </button>
        </form>
      ) : (
        <div className="space-y-4">
          <div className="text-center text-sm text-black/50">เข้าสู่ระบบด้วย</div>
          <button
            type="button"
            onClick={() => signIn("google", { callbackUrl: "/student/dashboard" })}
            className="btn-outline w-full"
          >
            <img src="https://www.google.com/favicon.ico" alt="Google" className="w-4 h-4" />
            เข้าสู่ระบบด้วย Google
          </button>
        </div>
      )}
    </div>
  );
}
