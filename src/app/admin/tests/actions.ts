"use server";
import { supabaseAdmin } from "@/lib/supabase";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/guards";

export async function addTest(formData: FormData) {
  await requireAdmin();
  const unit_id = Number(formData.get("unit_id"));
  const test_type = String(formData.get("test_type"));
  const title = String(formData.get("title") || "").trim();
  if (!unit_id || !title) redirect(`/admin/tests?unit_id=${unit_id}`);

  const db = supabaseAdmin();

  // ป้องกันการสร้างแบบทดสอบประเภทเดียวกันซ้ำในหน่วยเดียวกัน (เช่น มี "ก่อนเรียน" 2 อัน)
  // เพราะจะทำให้หน้าเรียนของนักเรียน error เนื่องจากระบบคาดว่าจะมีได้แค่ 1 อันต่อประเภท
  const { data: existing } = await db
    .from("tests")
    .select("id")
    .eq("unit_id", unit_id)
    .eq("test_type", test_type)
    .limit(1);
  if (existing && existing.length > 0) {
    const label = test_type === "pre" ? "ก่อนเรียน" : "หลังเรียน";
    redirect(
      `/admin/tests?unit_id=${unit_id}&error=${encodeURIComponent(
        `หน่วยนี้มีแบบทดสอบ${label}อยู่แล้ว ลบอันเดิมก่อนถึงจะสร้างใหม่ได้`
      )}`
    );
  }

  await db.from("tests").insert({ unit_id, test_type, title });
  revalidatePath("/admin/tests");
  redirect(`/admin/tests?unit_id=${unit_id}`);
}

export async function deleteTest(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const unit_id = String(formData.get("unit_id") || "");
  const db = supabaseAdmin();
  await db.from("tests").delete().eq("id", id);
  revalidatePath("/admin/tests");
  redirect(`/admin/tests?unit_id=${unit_id}`);
}

export async function addQuestion(formData: FormData) {
  await requireAdmin();
  const unit_id = String(formData.get("unit_id") || "");
  const test_id = Number(formData.get("test_id"));
  const question_text = String(formData.get("question_text") || "").trim();
  const option_a = String(formData.get("option_a") || "").trim();
  const option_b = String(formData.get("option_b") || "").trim();
  const option_c = String(formData.get("option_c") || "").trim();
  const option_d = String(formData.get("option_d") || "").trim();
  const correct_answer = String(formData.get("correct_answer"));
  const sort_order = Number(formData.get("sort_order") || 0);
  const points = Number(formData.get("points") || 1);

  if (!question_text || !option_a || !option_b || !option_c || !option_d) {
    redirect(`/admin/tests?unit_id=${unit_id}`);
  }

  const db = supabaseAdmin();
  await db.from("questions").insert({
    test_id,
    question_text,
    option_a,
    option_b,
    option_c,
    option_d,
    correct_answer,
    sort_order,
    points,
  });
  revalidatePath("/admin/tests");
  redirect(`/admin/tests?unit_id=${unit_id}`);
}

export async function deleteQuestion(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const unit_id = String(formData.get("unit_id") || "");
  const db = supabaseAdmin();
  await db.from("questions").delete().eq("id", id);
  revalidatePath("/admin/tests");
  redirect(`/admin/tests?unit_id=${unit_id}`);
}
