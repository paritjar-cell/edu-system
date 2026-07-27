"use server";
import { supabaseAdmin } from "@/lib/supabase";
import { auth } from "@/lib/auth";

export async function saveProfile(formData: FormData) {
  const session = await auth();
  if (!session || session.user.role !== "student") throw new Error("Unauthorized");

  const first_name = String(formData.get("first_name") || "").trim();
  const last_name = String(formData.get("last_name") || "").trim();
  const student_code = String(formData.get("student_code") || "").trim();

  const db = supabaseAdmin();
  await db
    .from("users")
    .update({ first_name, last_name, student_code, profile_complete: true })
    .eq("id", Number(session.user.id));
}
