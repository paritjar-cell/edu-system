"use server";
import { supabaseAdmin } from "@/lib/supabase";
import { auth } from "@/lib/auth";
import type { Question } from "@/lib/types";

export interface TestResultState {
  submitted: boolean;
  score: number;
  maxScore: number;
  correct: number;
  total: number;
  pct: number;
  status: "pass" | "fail" | null;
  preview: boolean;
}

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
  const pct = totalPoints > 0 ? (earned * 100) / totalPoints : 0;
  const status: "pass" | "fail" = pct >= 60 ? "pass" : "fail";

  if (!preview) {
    await db.from("test_results").insert({
      user_id: Number(session.user.id),
      test_id: testId,
      score: earned,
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
    score: earned,
    maxScore: totalPoints,
    correct,
    total,
    pct: Math.round(pct),
    status,
    preview,
  };
}

export const initialTestState: TestResultState = {
  submitted: false,
  score: 0,
  maxScore: 0,
  correct: 0,
  total: 0,
  pct: 0,
  status: null,
  preview: false,
};
