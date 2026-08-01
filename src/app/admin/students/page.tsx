import { supabaseAdmin } from "@/lib/supabase";
import StudentsTable from "./students-table";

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
        <StudentsTable students={enriched} totalUnits={totalUnits ?? 0} />
      </div>
    </div>
  );
}
