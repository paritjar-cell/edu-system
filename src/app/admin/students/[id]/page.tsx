import { supabaseAdmin } from "@/lib/supabase";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate } from "@/lib/utils";
import type { Unit } from "@/lib/types";

export default async function StudentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const sid = Number(id);
  const db = supabaseAdmin();

  const { data: student } = await db.from("users").select("*").eq("id", sid).eq("role", "student").maybeSingle();
  if (!student) notFound();

  const { data: units } = await db.from("units").select("*").order("sort_order").returns<Unit[]>();

  const rows = await Promise.all(
    (units ?? []).map(async (u) => {
      const { data: prog } = await db
        .from("unit_progress")
        .select("*")
        .eq("user_id", sid)
        .eq("unit_id", u.id)
        .maybeSingle();

      const { data: preRes } = await db
        .from("test_results")
        .select("score, max_score, status, tests!inner(unit_id, test_type)")
        .eq("user_id", sid)
        .eq("tests.unit_id", u.id)
        .eq("tests.test_type", "pre")
        .order("taken_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      const { data: postRes } = await db
        .from("test_results")
        .select("score, max_score, status, tests!inner(unit_id, test_type)")
        .eq("user_id", sid)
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
      return {
        unit: u,
        prog: p,
        pre: preRes,
        post: postRes,
        hasPre: !!preTest,
        hasPost: !!postTest,
        completed,
      };
    })
  );

  const completedCount = rows.filter((r) => r.completed).length;
  const total = rows.length;

  const { data: allResults } = await db.from("test_results").select("percentage").eq("user_id", sid);
  const avgScore =
    (allResults ?? []).length > 0
      ? Math.round((allResults ?? []).reduce((s, r) => s + Number(r.percentage), 0) / allResults!.length)
      : null;

  const fullName = `${student.first_name ?? ""} ${student.last_name ?? ""}`.trim() || "(ยังไม่ได้กรอกชื่อ)";

  return (
    <div className="p-6">
      <Link href="/admin/students" className="btn-outline !py-1 !px-3 text-xs mb-4 inline-block">
        « กลับไปรายชื่อนักศึกษา
      </Link>

      <div className="card p-6 mb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold">{fullName}</h3>
          <p className="text-black/60 text-sm">
            รหัสนักศึกษา: <strong>{student.student_code || "-"}</strong> &nbsp;|&nbsp; อีเมล: {student.email}
          </p>
          <p className="text-black/40 text-xs mt-1">สมัครสมาชิกเมื่อ {formatDate(student.created_at)}</p>
        </div>
        {!student.profile_complete && <span className="badge-warning">ยังไม่กรอกโปรไฟล์ครบถ้วน</span>}
      </div>

      <div className="grid md:grid-cols-3 gap-3 mb-4">
        <div className="card p-4 text-center text-white" style={{ background: "var(--teal)" }}>
          <div className="text-3xl font-bold">
            {completedCount}/{total}
          </div>
          <div className="text-sm opacity-90">หน่วยที่เรียนจบ</div>
        </div>
        <div className="card p-4 text-center text-white bg-emerald-600">
          <div className="text-3xl font-bold">{total ? Math.round((completedCount / total) * 100) : 0}%</div>
          <div className="text-sm opacity-90">ความคืบหน้ารวม</div>
        </div>
        <div className="card p-4 text-center bg-amber-400">
          <div className="text-3xl font-bold">{avgScore !== null ? `${avgScore}%` : "—"}</div>
          <div className="text-sm opacity-90">คะแนนเฉลี่ยทุกแบบทดสอบ</div>
        </div>
      </div>

      <div className="card p-4 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-black/50 border-b">
            <tr>
              <th className="py-2 pr-4">หน่วยการเรียนรู้</th>
              <th className="py-2 pr-4">ก่อนเรียน</th>
              <th className="py-2 pr-4">เนื้อหา</th>
              <th className="py-2 pr-4">หลังเรียน</th>
              <th className="py-2 pr-4">สถานะ</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ unit, prog, pre, post, hasPre, hasPost, completed }) => (
              <tr key={unit.id} className="border-b last:border-0">
                <td className="py-2 pr-4">{unit.title}</td>
                <td className="py-2 pr-4">
                  {!hasPre ? (
                    <span className="text-black/30 italic">ไม่มี</span>
                  ) : pre ? (
                    <span className={pre.status === "pass" ? "badge-success" : "badge-danger"}>
                      {pre.score}/{pre.max_score}
                    </span>
                  ) : (
                    <span className="text-black/40">—</span>
                  )}
                </td>
                <td className="py-2 pr-4">
                  {prog.content_viewed ? <span className="badge-success">เรียนแล้ว</span> : <span className="text-black/40">—</span>}
                </td>
                <td className="py-2 pr-4">
                  {!hasPost ? (
                    <span className="text-black/30 italic">ไม่มี</span>
                  ) : post ? (
                    <span className={post.status === "pass" ? "badge-success" : "badge-danger"}>
                      {post.score}/{post.max_score}
                    </span>
                  ) : (
                    <span className="text-black/40">—</span>
                  )}
                </td>
                <td className="py-2 pr-4">
                  {completed ? <span className="badge-success">จบแล้ว</span> : <span className="badge-warning">กำลังเรียน</span>}
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="py-6 text-center text-black/40">
                  ยังไม่มีหน่วยการเรียนรู้ในระบบ
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
