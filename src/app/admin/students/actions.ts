"use server";
import { supabaseAdmin } from "@/lib/supabase";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/guards";

export async function deleteStudent(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const db = supabaseAdmin();
  await db.from("users").delete().eq("id", id).eq("role", "student");
  revalidatePath("/admin/students");
}

export async function deleteStudents(formData: FormData) {
  await requireAdmin();
  const ids = formData.getAll("ids").map(Number).filter((n) => !Number.isNaN(n));
  if (ids.length === 0) return;
  const db = supabaseAdmin();
  await db.from("users").delete().in("id", ids).eq("role", "student");
  revalidatePath("/admin/students");
}

export async function deleteAllStudents() {
  await requireAdmin();
  const db = supabaseAdmin();
  await db.from("users").delete().eq("role", "student");
  revalidatePath("/admin/students");
}
