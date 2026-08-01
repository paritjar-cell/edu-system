import { supabaseAdmin } from "@/lib/supabase";
import { requireStudent } from "@/lib/guards";
import type { Unit } from "@/lib/types";
import Link from "next/link";

export default async function ResultsPage() {
  const session = await requireStudent();
  const uid = Number(session.user.id);
  const db = supabaseAdmin();

  const { data: units } = await db.from("units").select("*").order("sort_order").returns<Unit[]>();

  const rows = await Promise.all(
    (units ?? []).map(async (u) => {
      const { data: prog } = await db
        .from("unit_progress")
        .select("*")
        .eq("user_id", uid)
        .eq("unit_id", u.id)
        .maybeSingle();

      const { data: pre } = await db
        .from("test_results")
        .select("score, max_score, status, total_questions, tests!inner(unit_id, test_type)")
        .eq("user_id", uid)
        .eq("tests.unit_id", u.id)
        .eq("tests.test_type", "pre")
        .order("taken_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      const { data: post } = await db
        .from("test_results")
        .select("score, max_score, status, total_questions, tests!inner(unit_id, test_type)")
        .eq("user_id", uid)
        .eq("tests.unit_id", u.id)
        .eq("tests.test_type", "post")
        .order("taken_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      const { data: preTest } = await db
        .from("tests")
        .select("id")
        .eq("unit_id", u.id)
        .eq("test_type", "pre")
        .maybeSingle();
      const { data: postTest } = await db
        .from("tests")
        .select("id")
        .eq("unit_id", u.id)
        .eq("test_type", "post")
        .maybeSingle();

      const p = prog ?? { pre_test_done: false, content_viewed: false, post_test_done: false };
      // เช็คสถานะ "จบแล้ว" เทียบกับขั้นตอนที่แอดมินเพิ่มไว้จริงเท่านั้น
      const completed =
        (!preTest || p.pre_test_done) && p.content_viewed && (!postTest || p.post_test_done);
      return { unit: u, prog: p, pre, post, hasPre: !!preTest, hasPost: !!postTest, completed };
    })
  );

  const completedCount = rows.filter((r) => r.completed).length;
  const total = rows.length;

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">📊 สรุปผลการเรียน</h2>

      <div className="grid md:grid-cols-3 gap-4 mb-6">
        <div className="card p-6 text-center text-white" style={{ background: "var(--teal)" }}>
          <div className="text-3xl font-bold">
            {completedCount}/{total}
          </div>
          <p className="text-sm opacity-90 mt-1">หน่วยที่เรียนจบ</p>
        </div>
        <div className="card p-6 text-center text-[#2c2009]" style={{ background: "linear-gradient(135deg, var(--brass-light), var(--brass))" }}>
          <div className="text-3xl font-bold">{total ? Math.round((completedCount / total) * 100) : 0}%</div>
          <p className="text-sm opacity-90 mt-1">ความคืบหน้ารวม</p>
        </div>
        <div className="card p-6 text-center text-white" style={{ background: "var(--ink)" }}>
          <div className="text-3xl font-bold">{total - completedCount}</div>
          <p className="text-sm opacity-90 mt-1">หน่วยที่ยังไม่จบ</p>
        </div>
      </div>

      <div className="card p-4 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-black/50 border-b">
            <tr>
              <th className="py-2 pr-4">หน่วย</th>
              <th className="py-2 pr-4 text-center">ก่อนเรียน</th>
              <th className="py-2 pr-4 text-center">เนื้อหา</th>
              <th className="py-2 pr-4 text-center">หลังเรียน</th>
              <th className="py-2 pr-4 text-center">สถานะ</th>
              <th className="py-2 pr-4 text-center"></th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ unit, prog, pre, post, hasPre, hasPost, completed }) => (
              <tr key={unit.id} className="border-b last:border-0">
                <td className="py-2 pr-4 font-medium">{unit.title}</td>
                <td className="py-2 pr-4 text-center">
                  {!hasPre ? (
                    <span className="text-black/30 italic">ไม่มี</span>
                  ) : pre ? (
                    <span className={pre.status === "pass" ? "badge-success" : "badge-danger"}>
                      {pre.score}/{pre.total_questions}
                    </span>
                  ) : (
                    <span className="text-black/40">—</span>
                  )}
                </td>
                <td className="py-2 pr-4 text-center">
                  {prog.content_viewed ? "✅" : <span className="text-black/40">—</span>}
                </td>
                <td className="py-2 pr-4 text-center">
                  {!hasPost ? (
                    <span className="text-black/30 italic">ไม่มี</span>
                  ) : post ? (
                    <span className={post.status === "pass" ? "badge-success" : "badge-danger"}>
                      {post.score}/{post.total_questions}
                    </span>
                  ) : (
                    <span className="text-black/40">—</span>
                  )}
                </td>
                <td className="py-2 pr-4 text-center">
                  {completed ? <span className="badge-success">จบแล้ว</span> : <span className="badge-warning">กำลังเรียน</span>}
                </td>
                <td className="py-2 pr-4 text-center">
                  <Link href={`/student/learn?unit_id=${unit.id}`} className="btn-secondary !py-1 !px-2 text-xs">
                    เรียน
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
