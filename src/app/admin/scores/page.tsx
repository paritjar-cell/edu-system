import { supabaseAdmin } from "@/lib/supabase";
import { formatDateTime } from "@/lib/utils";
import type { Unit } from "@/lib/types";
import ResetButton from "./reset-button";

export default async function ScoresPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; unit_id?: string }>;
}) {
  const { status, unit_id } = await searchParams;
  const filter = status || "all";

  const db = supabaseAdmin();
  const { data: units } = await db.from("units").select("id, title").returns<Unit[]>();

  let query = db
    .from("test_results")
    .select(
      "user_id, test_id, score, max_score, total_questions, status, taken_at, users(first_name, last_name, student_code, email), tests(title, test_type, unit_id, units(title))"
    )
    .order("taken_at", { ascending: false });

  if (filter !== "all") query = query.eq("status", filter);

  const { data: rows } = await query;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let results = (rows ?? []) as any[];
  if (unit_id) {
    results = results.filter((r) => String(r.tests?.unit_id) === unit_id);
  }

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">ผลคะแนนนักเรียน</h2>

      <div className="card p-4 mb-4">
        <form className="grid md:grid-cols-12 gap-2">
          <select name="status" defaultValue={filter} className="input md:col-span-4">
            <option value="all">ทั้งหมด</option>
            <option value="pass">ผ่าน</option>
            <option value="fail">ไม่ผ่าน</option>
          </select>
          <select name="unit_id" defaultValue={unit_id || ""} className="input md:col-span-4">
            <option value="">ทุกหน่วย</option>
            {(units ?? []).map((u) => (
              <option key={u.id} value={u.id}>
                {u.title}
              </option>
            ))}
          </select>
          <button className="btn-primary md:col-span-2">กรอง</button>
          <a href="/admin/scores" className="btn-outline md:col-span-2 text-center">
            รีเซ็ต
          </a>
        </form>
      </div>

      <div className="card p-4 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-black/50 border-b">
            <tr>
              <th className="py-2 pr-4">รหัสนักศึกษา</th>
              <th className="py-2 pr-4">ชื่อ-นามสกุล</th>
              <th className="py-2 pr-4">หน่วย</th>
              <th className="py-2 pr-4">แบบทดสอบ</th>
              <th className="py-2 pr-4">คะแนน</th>
              <th className="py-2 pr-4">%</th>
              <th className="py-2 pr-4">สถานะ</th>
              <th className="py-2 pr-4">วันที่</th>
              <th className="py-2 pr-4">จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {results.map((r, i) => {
              const pct = r.max_score ? Math.round((r.score * 100) / r.max_score) : 0;
              const studentName = `${r.users?.first_name ?? ""} ${r.users?.last_name ?? ""}`.trim() || r.users?.email;
              return (
                <tr key={i} className="border-b last:border-0">
                  <td className="py-2 pr-4">{r.users?.student_code || "-"}</td>
                  <td className="py-2 pr-4">
                    {r.users?.first_name} {r.users?.last_name}
                  </td>
                  <td className="py-2 pr-4">{r.tests?.units?.title}</td>
                  <td className="py-2 pr-4">
                    {r.tests?.title} ({r.tests?.test_type === "pre" ? "ก่อน" : "หลัง"})
                  </td>
                  <td className="py-2 pr-4">
                    {r.score}/{r.max_score}
                  </td>
                  <td className="py-2 pr-4">{pct}%</td>
                  <td className="py-2 pr-4">
                    <span className={r.status === "pass" ? "badge-success" : "badge-danger"}>
                      {r.status === "pass" ? "ผ่าน" : "ไม่ผ่าน"}
                    </span>
                  </td>
                  <td className="py-2 pr-4">{formatDateTime(r.taken_at)}</td>
                  <td className="py-2 pr-4">
                    <ResetButton
                      userId={r.user_id}
                      testId={r.test_id}
                      unitId={r.tests?.unit_id}
                      testType={r.tests?.test_type}
                      studentName={studentName}
                    />
                  </td>
                </tr>
              );
            })}
            {results.length === 0 && (
              <tr>
                <td colSpan={9} className="py-6 text-center text-black/40">
                  ไม่มีข้อมูล
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-black/40 mt-3">
        💡 กด &quot;รีเซ็ต&quot; เพื่อลบผลคะแนนเดิมและให้นักเรียนทำแบบทดสอบนี้ใหม่ได้ — เลือกได้ว่าจะให้คะแนนเต็มตามปกติ หรือหักคะแนนในการทำครั้งถัดไป
      </p>
    </div>
  );
}
