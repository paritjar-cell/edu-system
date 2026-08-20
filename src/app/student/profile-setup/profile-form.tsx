"use client";
import { useState, useTransition } from "react";
import { useSession } from "next-auth/react";
import { saveProfile } from "./actions";

export default function ProfileSetupForm() {
  const { update } = useSession();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setError("");
        const formData = new FormData(e.currentTarget);
        startTransition(async () => {
          try {
            await saveProfile(formData);
          } catch (err) {
            setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด กรุณาลองใหม่");
            return;
          }
          // พยายามรีเฟรช session token ให้ทันสมัย แต่ถ้าล้มเหลว/ช้าก็ไม่ต้องรอ
          // เพราะฝั่งเซิร์ฟเวอร์ (guards.ts) จะเช็คกับฐานข้อมูลจริงซ้ำอีกชั้นอยู่แล้ว
          try {
            await update();
          } catch {
            // เพิกเฉย ไม่บล็อกการนำทาง
          }
          // ใช้ hard navigation แทน router.push เพื่อเลี่ยงปัญหา Router Cache
          window.location.href = "/student/dashboard";
        });
      }}
      className="space-y-4"
    >
      <div>
        <label className="block text-sm font-medium mb-1">ชื่อ</label>
        <input name="first_name" required className="input" />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">นามสกุล</label>
        <input name="last_name" required className="input" />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">รหัสนักศึกษา</label>
        <input name="student_code" required className="input" />
      </div>
      {error && <p className="text-rose-600 text-sm">{error}</p>}
      <button disabled={isPending} className="btn-gold w-full">
        {isPending ? "กำลังบันทึก..." : "บันทึกและเริ่มเรียน"}
      </button>
    </form>
  );
}
