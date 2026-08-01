import { supabaseAdmin } from "@/lib/supabase";
import Link from "next/link";
import { formatDateTime } from "@/lib/utils";

export default async function StudentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const search = (q || "").trim();

  const db = supabaseAdmin();
  let query = db
    .from("users")
    .select("id, first_name, last_name, student_code, email, created_at")
    .eq("role", "student")
    .order("first_name");

  if (search) {
    query = query.or(
      `first_name.ilike.%${search}%,last_name.ilike.%${search}%,student_code.ilike.%${search}%,email.ilike.%${search}%`
    );
  }
  const { data: students } = await query;

  const { count: totalUnits } = await db.from("units").select("*", { count: "exact", head: true });
  const { data: tests } = await db.from("tests").select("unit_id, test_type");
  const preTestUnits = new Set((tests ?? []).filter((t) => t.test_type === "pre").map((t) => t.unit_id));
  const postTestUnits = new Set((tests ?? []).filter((t) => t.test_type === "post").map((t) => t.unit_id));

  const enriched = await Promise.all(
    (students ?? []).map(async (s) => {
      const { data: progress } = await db.from("unit_progress").select("*").eq("user_id", s.id);
      const unitsCompleted = (progress ?? []).filter(
        (p) =>
          (!preTestUnits.has(p.unit_id) || p.pre_test_done) &&
          p.content_viewed &&
          (!postTestUnits.has(p.unit_id) || p.post_test_done)
      ).length;

      const { data: results } = await db.from("test_results").select("percentage, taken_at").eq("user_id", s.id);
      const avgScore =
        (results ?? []).length > 0
          ? Math.round((results ?? []).reduce((sum, r) => sum + Number(r.percentage), 0) / results!.length)
          : null;
      const lastActivity = (results ?? []).sort(
        (a, b) => new Date(b.taken_at).getTime() - new Date(a.taken_at).getTime()
      )[0]?.taken_at;

      return { ...s, unitsCompleted, avgScore, lastActivity };
    })
  );

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">ข้อมูลนักศึกษา</h2>

      <div className="card p-4 mb-4">
        <form className="grid md:grid-cols-12 gap-2">
          <input
            name="q"
            defaultValue={search}
            placeholder="ค้นหาชื่อ, รหัสนักศึกษา หรืออีเมล"
            className="input md:col-span-9"
          />
          <button className="btn-primary md:col-span-2">ค้นหา</button>
          <a href="/admin/students" className="btn-outline md:col-span-1 text-center">
            ล้าง
          </a>
        </form>
      </div>

      <div className="card p-4 overflow-x-auto">
        {enriched.length === 0 ? (
          <p className="text-center text-black/40 py-6">ไม่พบข้อมูลนักศึกษา</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-left text-black/50 border-b">
              <tr>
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
              {enriched.map((s) => (
                <tr key={s.id} className="border-b last:border-0">
                  <td className="py-2 pr-4">{s.student_code || "-"}</td>
                  <td className="py-2 pr-4">
                    {(s.first_name || s.last_name) ? `${s.first_name ?? ""} ${s.last_name ?? ""}` : "-"}
                  </td>
                  <td className="py-2 pr-4">{s.email}</td>
                  <td className="py-2 pr-4">
                    <span className="badge-info">
                      {s.unitsCompleted}/{totalUnits ?? 0}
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
                    <Link href={`/admin/students/${s.id}`} className="btn-outline !py-1 !px-2 text-xs">
                      ดูรายละเอียด
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
