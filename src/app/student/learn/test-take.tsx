"use client";
import { useActionState } from "react";
import Link from "next/link";
import type { Question, Test } from "@/lib/types";
import { submitTest } from "./actions";
import { initialTestState } from "./test-state";

const LABELS: Record<string, string> = { a: "ก", b: "ข", c: "ค", d: "ง" };

export default function TestTake({
  test,
  questions,
  type,
  unitId,
  preview,
}: {
  test: Test;
  questions: Question[];
  type: "pre" | "post";
  unitId: number;
  preview: boolean;
}) {
  const [state, formAction, isPending] = useActionState(submitTest, initialTestState);
  const totalMaxScore = questions.reduce((s, q) => s + (q.points || 1), 0);
  const nextHref = `/student/learn?unit_id=${unitId}&step=${type === "pre" ? "content" : "done"}${
    preview ? "&preview=1" : ""
  }`;

  if (state.submitted) {
    return (
      <div className="card p-10 text-center">
        <h2 className={`text-3xl font-bold mb-2 ${state.status === "pass" ? "text-emerald-600" : "text-rose-600"}`}>
          {state.status === "pass" ? "🎉 ผ่าน!" : "❌ ไม่ผ่าน"}
        </h2>
        <h3 className="text-xl font-semibold mb-1">
          คะแนน: {state.score} / {state.maxScore} คะแนน
        </h3>
        <p className="text-black/50 mb-1">คิดเป็น {state.pct}% (เกณฑ์ผ่าน: 60%)</p>
        <p className="text-black/70 mb-4">
          ทำถูก {state.correct} จาก {state.total} ข้อ
        </p>
        {state.preview && <p className="text-amber-600 mb-4">โหมดพรีวิว — ไม่ได้บันทึกคะแนน</p>}
        {state.penaltyApplied > 0 && (
          <p className="text-amber-600 mb-4">
            ⚠️ คะแนนถูกหัก {state.penaltyApplied}% ตามที่แอดมินกำหนดไว้ในการทำแบบทดสอบรอบนี้
          </p>
        )}
        <Link href={nextHref} className="btn-primary">
          {type === "pre" ? "เริ่มเรียนเนื้อหา →" : "กลับหน้าหลัก"}
        </Link>
      </div>
    );
  }

  return (
    <div className="card p-6">
      <h3 className="text-xl font-bold mb-1">
        {type === "pre" ? "📋 แบบทดสอบก่อนเรียน" : "🏆 แบบทดสอบหลังเรียน"}
      </h3>
      <h4 className="font-semibold text-black/70 mb-2">{test.title}</h4>
      <p className="text-black/50 text-sm mb-1">
        คะแนนรวม: <strong>{totalMaxScore} คะแนน</strong>
      </p>
      <p className="text-black/50 text-sm mb-4">เกณฑ์ผ่าน: 60%</p>

      <form action={formAction} className="space-y-4">
        <input type="hidden" name="test_id" value={test.id} />
        <input type="hidden" name="unit_id" value={unitId} />
        <input type="hidden" name="test_type" value={type} />
        <input type="hidden" name="preview" value={preview ? "1" : "0"} />

        {questions.map((q, i) => (
          <div key={q.id} className="rounded-lg bg-black/5 p-4">
            <p className="font-medium mb-2 flex justify-between gap-2">
              <span>
                {i + 1}. {q.question_text}
              </span>
              <span className="badge-info shrink-0">{q.points} คะแนน</span>
            </p>
            {(["a", "b", "c", "d"] as const).map((key) => {
              const val = q[`option_${key}`];
              if (!val) return null;
              return (
                <label key={key} className="flex items-center gap-2 mb-1.5 text-sm cursor-pointer">
                  <input type="radio" name={`q${q.id}`} value={key} required />
                  {LABELS[key]}. {val}
                </label>
              );
            })}
          </div>
        ))}

        <div className="flex flex-col gap-2 pt-2">
          <button type="submit" disabled={isPending} className="btn-primary">
            {isPending ? "กำลังส่ง..." : "ส่งคำตอบ"}
          </button>
          <Link href={nextHref} className="btn-secondary text-center">
            ยกเลิก
          </Link>
        </div>
      </form>
    </div>
  );
}
