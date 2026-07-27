import { supabaseAdmin } from "@/lib/supabase";
import { formatDateTime } from "@/lib/utils";

export default async function AdminDashboard() {
  const db = supabaseAdmin();

  const [
    { count: students },
    { count: units },
    { count: media },
    { count: tests },
    { count: pass },
    { count: fail },
  ] = await Promise.all([
    db.from("users").select("*", { count: "exact", head: true }).eq("role", "student"),
    db.from("units").select("*", { count: "exact", head: true }),
    db.from("media").select("*", { count: "exact", head: true }),
    db.from("tests").select("*", { count: "exact", head: true }),
    db.from("test_results").select("*", { count: "exact", head: true }).eq("status", "pass"),
    db.from("test_results").select("*", { count: "exact", head: true }).eq("status", "fail"),
  ]);

  const { data: recent } = await db
    .from("test_results")
    .select("score, max_score, status, taken_at, users(first_name, last_name), tests(title, test_type)")
    .order("taken_at", { ascending: false })
    .limit(10);

  const stats = [
    { label: "นักเรียน", value: students ?? 0 },
    { label: "หน่วยการเรียนรู้", value: units ?? 0 },
    { label: "สื่อการสอน", value: media ?? 0 },
    { label: "แบบทดสอบ", value: tests ?? 0 },
    { label: "ผ่านเกณฑ์", value: pass ?? 0 },
    { label: "ไม่ผ่าน", value: fail ?? 0 },
  ];

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">แดชบอร์ดผู้ดูแลระบบ</h2>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
        {stats.map((s) => (
          <div key={s.label} className="card p-4 text-center">
            <div className="text-2xl font-bold">{s.value}</div>
            <div className="text-xs text-black/50 mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="card p-4">
        <h3 className="font-semibold mb-3">กิจกรรมล่าสุด</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-black/50 border-b">
              <tr>
                <th className="py-2 pr-4">นักเรียน</th>
                <th className="py-2 pr-4">แบบทดสอบ</th>
                <th className="py-2 pr-4">คะแนน</th>
                <th className="py-2 pr-4">สถานะ</th>
                <th className="py-2 pr-4">วันที่</th>
              </tr>
            </thead>
            <tbody>
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {(recent ?? []).map((r: any, i: number) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="py-2 pr-4">
                    {r.users?.first_name} {r.users?.last_name}
                  </td>
                  <td className="py-2 pr-4">
                    {r.tests?.title} ({r.tests?.test_type === "pre" ? "ก่อนเรียน" : "หลังเรียน"})
                  </td>
                  <td className="py-2 pr-4">
                    {r.score}/{r.max_score}
                  </td>
                  <td className="py-2 pr-4">
                    <span className={r.status === "pass" ? "badge-success" : "badge-danger"}>
                      {r.status === "pass" ? "ผ่าน" : "ไม่ผ่าน"}
                    </span>
                  </td>
                  <td className="py-2 pr-4">{formatDateTime(r.taken_at)}</td>
                </tr>
              ))}
              {(recent ?? []).length === 0 && (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-black/40">
                    ยังไม่มีข้อมูล
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
