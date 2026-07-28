"use server";
import { supabaseAdmin } from "@/lib/supabase";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/guards";

const ALLOWED_IMAGE_EXT = ["jpg", "jpeg", "png", "webp", "gif"];

async function uploadCoverImage(file: File): Promise<string> {
  const db = supabaseAdmin();
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  if (!ALLOWED_IMAGE_EXT.includes(ext)) {
    throw new Error("รองรับเฉพาะไฟล์รูปภาพ: JPG, PNG, WEBP, GIF เท่านั้น");
  }
  const filename = `news_${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;
  const bytes = new Uint8Array(await file.arrayBuffer());
  const { error } = await db.storage.from("media").upload(filename, bytes, {
    contentType: file.type,
  });
  if (error) throw new Error("อัปโหลดรูปล้มเหลว: " + error.message);
  const { data: pub } = db.storage.from("media").getPublicUrl(filename);
  return pub.publicUrl;
}

async function readFields(formData: FormData) {
  const title = String(formData.get("title") || "").trim();
  const content = String(formData.get("content") || "").trim();
  let cover_image = String(formData.get("cover_image") || "").trim();
  const start_date = String(formData.get("start_date") || "");
  const end_date = String(formData.get("end_date") || "").trim();
  const is_published = formData.get("is_published") ? true : false;

  const file = formData.get("cover_image_file") as File | null;
  if (file && file.size > 0) {
    cover_image = await uploadCoverImage(file);
  }

  return { title, content, cover_image, start_date, end_date, is_published };
}

export async function addNews(formData: FormData) {
  await requireAdmin();
  let f;
  try {
    f = await readFields(formData);
  } catch (e) {
    redirect(`/admin/news?error=${encodeURIComponent((e as Error).message)}`);
  }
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
  revalidatePath("/news");
  redirect("/admin/news");
}

export async function editNews(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  let f;
  try {
    f = await readFields(formData);
  } catch (e) {
    redirect(`/admin/news?error=${encodeURIComponent((e as Error).message)}`);
  }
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
  revalidatePath("/news");
  redirect("/admin/news");
}

export async function deleteNews(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const db = supabaseAdmin();
  await db.from("news").delete().eq("id", id);
  revalidatePath("/admin/news");
  revalidatePath("/news");
}
