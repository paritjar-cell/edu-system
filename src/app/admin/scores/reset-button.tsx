"use client";
import { useState } from "react";
import { resetTestResult } from "./actions";

export default function ResetButton({
  userId,
  testId,
  unitId,
  testType,
  studentName,
}: {
  userId: number;
  testId: number;
  unitId: number;
  testType: "pre" | "post";
  studentName: string;
}) {
  const [open, setOpen] = useState(false);
  const [penalty, setPenalty] = useState("0");

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="btn-outline !py-1 !px-2 text-xs">
        🔄 รีเซ็ต
      </button>
    );
  }

  return (
    <div className="inline-flex items-center gap-1 flex-wrap">
      <select
        value={penalty}
        onChange={(e) => setPenalty(e.target.value)}
        className="input !py-1 !px-1.5 text-xs w-auto"
      >
        <option value="0">คะแนนเต็มปกติ</option>
        <option value="10">หัก 10%</option>
        <option value="20">หัก 20%</option>
        <option value="30">หัก 30%</option>
        <option value="50">หัก 50%</option>
      </select>
      <form
        action={resetTestResult}
        onSubmit={(e) => {
          const label = penalty === "0" ? "ให้คะแนนเต็มตามปกติ" : `หักคะแนน ${penalty}%`;
          if (!confirm(`รีเซ็ตให้ "${studentName}" ทำแบบทดสอบนี้ใหม่ (${label})?`)) {
            e.preventDefault();
          } else {
            setOpen(false);
          }
        }}
      >
        <input type="hidden" name="user_id" value={userId} />
        <input type="hidden" name="test_id" value={testId} />
        <input type="hidden" name="unit_id" value={unitId} />
        <input type="hidden" name="test_type" value={testType} />
        <input type="hidden" name="penalty_percent" value={penalty} />
        <button className="btn-primary !py-1 !px-2 text-xs">ยืนยัน</button>
      </form>
      <button onClick={() => setOpen(false)} className="btn-outline !py-1 !px-2 text-xs">
        ยกเลิก
      </button>
    </div>
  );
}
