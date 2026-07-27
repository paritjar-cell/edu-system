"use server";
import { supabaseAdmin } from "@/lib/supabase";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/guards";

function readFields(formData: FormData) {
  const title = String(formData.get("title") || "").trim();
  const content = String(formData.get("content") || "").trim();
  const cover_image = String(formData.get("cover_image") || "").trim();
  const start_date = String(formData.get("start_date") || "");
  const end_date = String(formData.get("end_date") || "").trim();
  const is_published = formData.get("is_published") ? true : false;
  return { title, content, cover_image, start_date, end_date, is_published };
}

export async function addNews(formData: FormData) {
  await requireAdmin();
  const f = readFields(formData);
  if (!f.title || !f.content || !f.start_date) redirect("/admin/news?error=required");
  if (f.end_date && f.end_date < f.start_date) redirect("/admin/news?error=daterange");

  const db = supabaseAdmin();
  await db.from("news").insert({
    title: f.title,
    content: f.content,
    cover_image: f.cover_image || null,
    start_date: f.start_date,
    end_date: f.end_date || null,
    is_published: f.is_published,
  });
  revalidatePath("/admin/news");
  redirect("/admin/news");
}

export async function editNews(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const f = readFields(formData);
  if (!f.title || !f.content || !f.start_date) redirect("/admin/news?error=required");
  if (f.end_date && f.end_date < f.start_date) redirect("/admin/news?error=daterange");

  const db = supabaseAdmin();
  await db
    .from("news")
    .update({
      title: f.title,
      content: f.content,
      cover_image: f.cover_image || null,
      start_date: f.start_date,
      end_date: f.end_date || null,
      is_published: f.is_published,
    })
    .eq("id", id);
  revalidatePath("/admin/news");
  redirect("/admin/news");
}

export async function deleteNews(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const db = supabaseAdmin();
  await db.from("news").delete().eq("id", id);
  revalidatePath("/admin/news");
}
