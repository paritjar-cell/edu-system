"use server";
import { supabaseAdmin } from "@/lib/supabase";
import { auth } from "@/lib/auth";

export async function saveProfile(formData: FormData) {
  const session = await auth();
  if (!session || session.user.role !== "student") throw new Error("Unauthorized");

  const userId = Number(session.user.id);
  if (!userId) throw new Error("Invalid session: missing user id");

  const first_name = String(formData.get("first_name") || "").trim();
  const last_name = String(formData.get("last_name") || "").trim();
  const student_code = String(formData.get("student_code") || "").trim();

  if (!first_name || !last_name || !student_code) {
    throw new Error("กรุณากรอกข้อมูลให้ครบ");
  }

  const db = supabaseAdmin();
  const { data, error } = await db
    .from("users")
    .update({ first_name, last_name, student_code, profile_complete: true })
    .eq("id", userId)
    .select("id, profile_complete")
    .single();

  // ถ้า Supabase คืน error (เช่น constraint, connection) ให้โยนต่อทันที
  // แทนที่จะปล่อยผ่านแบบเงียบ ๆ ซึ่งเป็นสาเหตุหลักที่ทำให้ profile_complete
  // ไม่เคยถูกตั้งเป็น true จริง และวนกลับมาหน้ากรอกข้อมูลไม่รู้จบ
  if (error) {
    throw new Error(`บันทึกไม่สำเร็จ: ${error.message}`);
  }

  // เผื่อกรณี id ไม่ตรงกับแถวไหนเลย (0 แถวถูกอัปเดต) แต่ไม่มี error
  if (!data || data.profile_complete !== true) {
    throw new Error("บันทึกข้อมูลไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
  }
}
