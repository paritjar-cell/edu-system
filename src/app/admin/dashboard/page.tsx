import { supabaseAdmin } from "@/lib/supabase";
import { formatDateTime } from "@/lib/utils";
import { PassFailPie, UnitResultsBar, ActivityTrend, OverviewBar } from "./charts";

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

  // ข้อมูลสำหรับกราฟแท่ง: ผ่าน/ไม่ผ่าน แยกตามหน่วยการเรียนรู้
  const { data: allResults } = await db
    .from("test_results")
    .select("status, tests(unit_id, units(title))");

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const byUnit = new Map<string, { pass: number; fail: number }>();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  for (const r of (allResults ?? []) as any[]) {
    const title = r.tests?.units?.title;
    if (!title) continue;
    const entry = byUnit.get(title) ?? { pass: 0, fail: 0 };
    if (r.status === "pass") entry.pass++;
    else entry.fail++;
    byUnit.set(title, entry);
  }
  const unitChartData = Array.from(byUnit.entries()).map(([unit, v]) => ({ unit, ...v }));

  // ข้อมูลสำหรับกราฟเส้น: จำนวนครั้งที่ทำแบบทดสอบใน 7 วันล่าสุด
  const days: { date: string; count: number }[] = [];
  const dayKeys: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    dayKeys.push(key);
    days.push({
      date: d.toLocaleDateString("th-TH", { day: "2-digit", month: "2-digit" }),
      count: 0,
    });
  }
  const { data: recentResults } = await db
    .from("test_results")
    .select("taken_at")
    .gte("taken_at", dayKeys[0]);
  for (const r of recentResults ?? []) {
    const key = String(r.taken_at).slice(0, 10);
    const idx = dayKeys.indexOf(key);
    if (idx >= 0) days[idx].count++;
  }

  const stats = [
    { label: "นักเรียน", value: students ?? 0 },
    { label: "หน่วยการเรียนรู้", value: units ?? 0 },
    { label: "สื่อการสอน", value: media ?? 0 },
    { label: "แบบทดสอบ", value: tests ?? 0 },
    { label: "ผ่านเกณฑ์", value: pass ?? 0 },
    { label: "ไม่ผ่าน", value: fail ?? 0 },
  ];

  const overviewChartData = [
    { label: "นักเรียน", value: students ?? 0 },
    { label: "หน่วย", value: units ?? 0 },
    { label: "สื่อ", value: media ?? 0 },
    { label: "แบบทดสอบ", value: tests ?? 0 },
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

      <div className="grid md:grid-cols-2 gap-4 mb-4">
        <div className="card p-4">
          <h3 className="font-semibold mb-3">สัดส่วนผ่าน/ไม่ผ่าน (ทุกแบบทดสอบ)</h3>
          <PassFailPie pass={pass ?? 0} fail={fail ?? 0} />
        </div>
        <div className="card p-4">
          <h3 className="font-semibold mb-3">ภาพรวมระบบ</h3>
          <OverviewBar data={overviewChartData} />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4 mb-4">
        <div className="card p-4">
          <h3 className="font-semibold mb-3">ผลสอบแยกตามหน่วยการเรียนรู้</h3>
          <UnitResultsBar data={unitChartData} />
        </div>
        <div className="card p-4">
          <h3 className="font-semibold mb-3">กิจกรรมการทำแบบทดสอบ 7 วันล่าสุด</h3>
          <ActivityTrend data={days} />
        </div>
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
