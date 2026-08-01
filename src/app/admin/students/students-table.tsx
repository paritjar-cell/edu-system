"use client";
import { useState } from "react";
import Link from "next/link";
import { formatDateTime } from "@/lib/utils";
import { deleteStudent, deleteStudents, deleteAllStudents } from "./actions";

interface StudentRow {
  id: number;
  student_code: string | null;
  first_name: string | null;
  last_name: string | null;
  email: string;
  unitsCompleted: number;
  avgScore: number | null;
  lastActivity?: string;
}

export default function StudentsTable({
  students,
  totalUnits,
}: {
  students: StudentRow[];
  totalUnits: number;
}) {
  const [selected, setSelected] = useState<Set<number>>(new Set());

  const allSelected = students.length > 0 && selected.size === students.length;

  function toggleAll() {
    if (allSelected) {
      setSelected(new Set());
    } else {
      setSelected(new Set(students.map((s) => s.id)));
    }
  }

  function toggleOne(id: number) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="text-sm text-black/50">
          {selected.size > 0 ? `เลือกไว้ ${selected.size} คน` : `ทั้งหมด ${students.length} คน`}
        </div>
        <div className="flex gap-2">
          {selected.size > 0 && (
            <form
              action={deleteStudents}
              onSubmit={(e) => {
                if (!confirm(`ลบนักศึกษาที่เลือกไว้ ${selected.size} คน? การกระทำนี้ไม่สามารถย้อนกลับได้`)) {
                  e.preventDefault();
                }
              }}
            >
              {Array.from(selected).map((id) => (
                <input key={id} type="hidden" name="ids" value={id} />
              ))}
              <button className="btn-danger !py-1.5 !px-3 text-sm">
                🗑️ ลบที่เลือก ({selected.size})
              </button>
            </form>
          )}
          {students.length > 0 && (
            <form
              action={deleteAllStudents}
              onSubmit={(e) => {
                if (
                  !confirm(
                    `ลบนักศึกษาทั้งหมด ${students.length} คนออกจากระบบ? การกระทำนี้ไม่สามารถย้อนกลับได้ และจะลบผลคะแนน/ความคืบหน้าของทุกคนด้วย`
                  )
                ) {
                  e.preventDefault();
                }
              }}
            >
              <button className="btn-danger !py-1.5 !px-3 text-sm">🗑️ ลบทั้งหมด</button>
            </form>
          )}
        </div>
      </div>

      {students.length === 0 ? (
        <p className="text-center text-black/40 py-6">ไม่พบข้อมูลนักศึกษา</p>
      ) : (
        <table className="w-full text-sm">
          <thead className="text-left text-black/50 border-b">
            <tr>
              <th className="py-2 pr-2 w-8">
                <input type="checkbox" checked={allSelected} onChange={toggleAll} />
              </th>
              <th className="py-2 pr-4">รหัสนักศึกษา</th>
              <th className="py-2 pr-4">ชื่อ-นามสกุล</th>
              <th className="py-2 pr-4">อีเมล</th>
              <th className="py-2 pr-4">หน่วยที่จบ</th>
              <th className="py-2 pr-4">คะแนนเฉลี่ย</th>
              <th className="py-2 pr-4">ทำแบบทดสอบล่าสุด</th>
              <th className="py-2 pr-4">จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s.id} className="border-b last:border-0">
                <td className="py-2 pr-2">
                  <input type="checkbox" checked={selected.has(s.id)} onChange={() => toggleOne(s.id)} />
                </td>
                <td className="py-2 pr-4">{s.student_code || "-"}</td>
                <td className="py-2 pr-4">
                  {s.first_name || s.last_name ? `${s.first_name ?? ""} ${s.last_name ?? ""}` : "-"}
                </td>
                <td className="py-2 pr-4">{s.email}</td>
                <td className="py-2 pr-4">
                  <span className="badge-info">
                    {s.unitsCompleted}/{totalUnits}
                  </span>
                </td>
                <td className="py-2 pr-4">
                  {s.avgScore !== null ? (
                    <span className={s.avgScore >= 50 ? "badge-success" : "badge-danger"}>{s.avgScore}%</span>
                  ) : (
                    <span className="text-black/40">—</span>
                  )}
                </td>
                <td className="py-2 pr-4">
                  {s.lastActivity ? formatDateTime(s.lastActivity) : <span className="text-black/40">ยังไม่มีข้อมูล</span>}
                </td>
                <td className="py-2 pr-4">
                  <div className="flex gap-1">
                    <Link href={`/admin/students/${s.id}`} className="btn-outline !py-1 !px-2 text-xs">
                      ดูรายละเอียด
                    </Link>
                    <form
                      action={deleteStudent}
                      onSubmit={(e) => {
                        if (!confirm(`ลบนักศึกษา "${s.first_name ?? s.email}"?`)) e.preventDefault();
                      }}
                    >
                      <input type="hidden" name="id" value={s.id} />
                      <button className="btn-danger !py-1 !px-2 text-xs">ลบ</button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
