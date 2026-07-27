import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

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
    redirect("/student/profile-setup");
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
