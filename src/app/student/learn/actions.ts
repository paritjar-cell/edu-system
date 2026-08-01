"use server";
import { supabaseAdmin } from "@/lib/supabase";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import type { Question } from "@/lib/types";
import type { TestResultState } from "./test-state";

export async function submitTest(
  _prevState: TestResultState,
  formData: FormData
): Promise<TestResultState> {
  const session = await auth();
  if (!session || (session.user.role !== "student" && session.user.role !== "admin")) {
    throw new Error("Unauthorized");
  }
  const preview = formData.get("preview") === "1";
  if (session.user.role === "admin" && !preview) {
    throw new Error("Unauthorized");
  }

  const testId = Number(formData.get("test_id"));
  const unitId = Number(formData.get("unit_id"));
  const testType = String(formData.get("test_type")) as "pre" | "post";

  const db = supabaseAdmin();
  const { data: questions } = await db
    .from("questions")
    .select("*")
    .eq("test_id", testId)
    .order("sort_order")
    .returns<Question[]>();

  const qs = questions ?? [];
  let correct = 0;
  let earned = 0;
  let totalPoints = 0;

  for (const q of qs) {
    totalPoints += q.points || 1;
    const answer = formData.get(`q${q.id}`);
    if (answer === q.correct_answer) {
      correct++;
      earned += q.points || 1;
    }
  }

  const total = qs.length;
  let pct = totalPoints > 0 ? (earned * 100) / totalPoints : 0;
  let penaltyApplied = 0;

  if (!preview) {
    // เช็คว่าแอดมินตั้งค่าหักคะแนนไว้สำหรับการทำแบบทดสอบนี้รอบนี้หรือไม่ (จากการกด "รีเซ็ต")
    const { data: retakeSetting } = await db
      .from("retake_settings")
      .select("penalty_percent")
      .eq("user_id", Number(session.user.id))
      .eq("test_id", testId)
      .maybeSingle();

    if (retakeSetting && retakeSetting.penalty_percent > 0) {
      penaltyApplied = retakeSetting.penalty_percent;
      earned = earned * (1 - penaltyApplied / 100);
      pct = totalPoints > 0 ? (earned * 100) / totalPoints : 0;
      // ใช้ค่าหักคะแนนนี้ครั้งเดียว แล้วลบทิ้ง
      await db
        .from("retake_settings")
        .delete()
        .eq("user_id", Number(session.user.id))
        .eq("test_id", testId);
    }
  }

  const status: "pass" | "fail" = pct >= 60 ? "pass" : "fail";

  if (!preview) {
    await db.from("test_results").insert({
      user_id: Number(session.user.id),
      test_id: testId,
      score: Math.round(earned * 100) / 100,
      max_score: totalPoints,
      total_questions: total,
      correct_answers: correct,
      percentage: pct,
      status,
    });

    const col = testType === "pre" ? "pre_test_done" : "post_test_done";
    await db
      .from("unit_progress")
      .upsert({ user_id: Number(session.user.id), unit_id: unitId, [col]: true }, { onConflict: "user_id,unit_id" });
  }

  return {
    submitted: true,
    score: Math.round(earned * 100) / 100,
    maxScore: totalPoints,
    correct,
    total,
    pct: Math.round(pct),
    status,
    preview,
    penaltyApplied,
  };
}


// สำหรับหน่วยการเรียนรู้ที่ไม่มีแบบทดสอบก่อน/หลังเรียน — ให้นักเรียนกดปุ่ม
// "เรียนจบแล้ว" เพื่อทำเครื่องหมายว่าหน่วยนี้เรียนจบสมบูรณ์
export async function finishUnit(formData: FormData) {
  const session = await auth();
  if (!session || session.user.role !== "student") {
    throw new Error("Unauthorized");
  }
  const unitId = Number(formData.get("unit_id"));

  const db = supabaseAdmin();
  await db.from("unit_progress").upsert(
    {
      user_id: Number(session.user.id),
      unit_id: unitId,
      pre_test_done: true,
      content_viewed: true,
      post_test_done: true,
    },
    { onConflict: "user_id,unit_id" }
  );

  redirect("/student/dashboard");
}
