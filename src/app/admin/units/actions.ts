"use server";
import { supabaseAdmin } from "@/lib/supabase";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/guards";

export async function addUnit(formData: FormData) {
  await requireAdmin();
  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const sort_order = Number(formData.get("sort_order") || 0);
  if (!title || !description) return;

  const db = supabaseAdmin();
  await db.from("units").insert({ title, description, sort_order });
  revalidatePath("/admin/units");
}

export async function editUnit(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const sort_order = Number(formData.get("sort_order") || 0);
  if (!title || !description) return;

  const db = supabaseAdmin();
  await db.from("units").update({ title, description, sort_order }).eq("id", id);
  revalidatePath("/admin/units");
}

export async function deleteUnit(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const db = supabaseAdmin();
  await db.from("units").delete().eq("id", id);
  revalidatePath("/admin/units");
}
