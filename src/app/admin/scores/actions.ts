"use server";
import { supabaseAdmin } from "@/lib/supabase";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/guards";

export async function resetTestResult(formData: FormData) {
  await requireAdmin();
  const userId = Number(formData.get("user_id"));
  const testId = Number(formData.get("test_id"));
  const unitId = Number(formData.get("unit_id"));
  const testType = String(formData.get("test_type")) as "pre" | "post";
  const penaltyPercent = Math.min(100, Math.max(0, Number(formData.get("penalty_percent") || 0)));

  const db = supabaseAdmin();

  // ลบผลคะแนนเดิมทั้งหมดของนักเรียนคนนี้สำหรับแบบทดสอบนี้ เพื่อให้ทำใหม่ได้
  await db.from("test_results").delete().eq("user_id", userId).eq("test_id", testId);

  // รีเซ็ตสถานะความคืบหน้าของหน่วยนี้ ให้กลับไปทำแบบทดสอบใหม่ได้
  const col = testType === "pre" ? "pre_test_done" : "post_test_done";
  await db
    .from("unit_progress")
    .upsert({ user_id: userId, unit_id: unitId, [col]: false }, { onConflict: "user_id,unit_id" });

  // ตั้งค่าการหักคะแนนสำหรับการทำครั้งถัดไป (0 = ให้คะแนนเต็มตามปกติ)
  if (penaltyPercent > 0) {
    await db
      .from("retake_settings")
      .upsert({ user_id: userId, test_id: testId, penalty_percent: penaltyPercent }, { onConflict: "user_id,test_id" });
  } else {
    await db.from("retake_settings").delete().eq("user_id", userId).eq("test_id", testId);
  }

  revalidatePath("/admin/scores");
  revalidatePath("/admin/students");
}
