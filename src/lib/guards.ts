import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";

// ค่า profileComplete ใน session มาจาก JWT ที่อาจไม่ทันอัปเดตทันทีหลังกรอกโปรไฟล์
// (เช่น กรณี useSession().update() ทำงานช้ากว่าที่คาด) เพื่อป้องกันปัญหาวนลูป
// กลับไปหน้ากรอกโปรไฟล์ไม่รู้จบ ให้เช็คซ้ำกับฐานข้อมูลจริงเฉพาะตอนที่ JWT บอกว่ายังไม่ครบ
export async function isProfileActuallyComplete(userId: string): Promise<boolean> {
  const db = supabaseAdmin();
  const { data } = await db
    .from("users")
    .select("profile_complete")
    .eq("id", Number(userId))
    .maybeSingle();
  return !!data?.profile_complete;
}

export async function requireAdmin() {
  const session = await auth();
  if (!session || session.user.role !== "admin") {
    redirect("/");
  }
  return session;
}

export async function requireStudent() {
  const session = await auth();
  if (!session || session.user.role !== "student") {
    redirect("/");
  }
  if (!session.user.profileComplete) {
    const actuallyComplete = await isProfileActuallyComplete(session.user.id);
    if (!actuallyComplete) {
      redirect("/student/profile-setup");
    }
  }
  return session;
}

// ใช้ตอน login ด้วย Google ครั้งแรก (ยังไม่กรอกโปรไฟล์)
export async function requireStudentAny() {
  const session = await auth();
  if (!session || session.user.role !== "student") {
    redirect("/");
  }
  return session;
}
