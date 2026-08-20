"use server";
import { supabaseAdmin } from "@/lib/supabase";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/guards";
import { extractYouTubeId } from "@/lib/utils";

const ALLOWED_EXT = ["pdf", "docx", "doc"];

export async function addMedia(formData: FormData) {
  await requireAdmin();
  const unit_id = Number(formData.get("unit_id"));
  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim();
  let media_type = String(formData.get("media_type") || "youtube");
  let media_url = String(formData.get("media_url") || "").trim();
  const sort_order = Number(formData.get("sort_order") || 0);
  const file = formData.get("file_upload") as File | null;

  if (!title || !unit_id) {
    redirect(`/admin/media?unit_id=${unit_id}&error=${encodeURIComponent("ต้องกรอกชื่อสื่อ")}`);
  }

  const db = supabaseAdmin();
  let youtube_id: string | null = null;

  if (file && file.size > 0) {
    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    if (!ALLOWED_EXT.includes(ext)) {
      redirect(`/admin/media?unit_id=${unit_id}&error=${encodeURIComponent("ไฟล์ที่อนุญาต: PDF, DOCX เท่านั้น")}`);
    }
    const filename = `${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;
    const bytes = new Uint8Array(await file.arrayBuffer());
    const { error: upErr } = await db.storage.from("media").upload(filename, bytes, {
      contentType: file.type,
    });
    if (upErr) {
      redirect(`/admin/media?unit_id=${unit_id}&error=${encodeURIComponent("อัปโหลดไฟล์ล้มเหลว: " + upErr.message)}`);
    }
    const { data: pub } = db.storage.from("media").getPublicUrl(filename);
    media_url = pub.publicUrl;
    media_type = ext;
  } else if (media_type === "youtube") {
    if (!media_url) {
      redirect(`/admin/media?unit_id=${unit_id}&error=${encodeURIComponent("ต้องระบุ URL ของ YouTube")}`);
    }
    youtube_id = extractYouTubeId(media_url);
    if (!youtube_id) {
      redirect(
        `/admin/media?unit_id=${unit_id}&error=${encodeURIComponent(
          "ไม่พบรหัสวิดีโอจาก URL ที่ระบุ กรุณาตรวจสอบลิงก์ YouTube อีกครั้ง"
        )}`
      );
    }
  } else if (media_type === "link" && !media_url) {
    redirect(`/admin/media?unit_id=${unit_id}&error=${encodeURIComponent("ต้องระบุ URL")}`);
  } else if (!media_url && media_type === "file") {
    redirect(`/admin/media?unit_id=${unit_id}&error=${encodeURIComponent("ต้องระบุ URL หรืออัปโหลดไฟล์")}`);
  }

  await db.from("media").insert({
    unit_id,
    title,
    description: description || null,
    media_type,
    media_url,
    youtube_id,
    sort_order,
  });

  revalidatePath("/admin/media");
  redirect(`/admin/media?unit_id=${unit_id}`);
}

export async function deleteMedia(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const unit_id = String(formData.get("unit_id") || "");
  const db = supabaseAdmin();

  const { data: m } = await db.from("media").select("media_url, media_type").eq("id", id).maybeSingle();
  if (m && ["pdf", "docx", "doc"].includes(m.media_type)) {
    try {
      const path = decodeURIComponent(new URL(m.media_url).pathname.split("/media/").pop() || "");
      if (path) await db.storage.from("media").remove([path]);
    } catch {
      // ignore cleanup errors
    }
  }

  await db.from("media").delete().eq("id", id);
  revalidatePath("/admin/media");
  redirect(`/admin/media?unit_id=${unit_id}`);
}
