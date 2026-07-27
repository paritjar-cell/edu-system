import { supabaseAdmin } from "@/lib/supabase";
import { requireStudent } from "@/lib/guards";
import type { Unit, UnitProgress } from "@/lib/types";
import Link from "next/link";

export default async function StudentDashboard() {
  const session = await requireStudent();
  const uid = Number(session.user.id);

  const db = supabaseAdmin();
  const { data: units } = await db.from("units").select("*").order("sort_order").returns<Unit[]>();
  const { data: progressRows } = await db.from("unit_progress").select("*").eq("user_id", uid).returns<UnitProgress[]>();

  const progressMap = new Map((progressRows ?? []).map((p) => [p.unit_id, p]));

  const enriched = (units ?? []).map((u) => {
    const prog = progressMap.get(u.id) ?? { pre_test_done: false, content_viewed: false, post_test_done: false };
    const completed = prog.pre_test_done && prog.content_viewed && prog.post_test_done;
    const done = Number(prog.pre_test_done) + Number(prog.content_viewed) + Number(prog.post_test_done);
    return { unit: u, prog, completed, pct: Math.round((done / 3) * 100) };
  });

  const notDone = enriched.filter((u) => !u.completed);

  return (
    <div>
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-3 mb-6">
        <div>
          <h2 className="text-2xl font-bold">
            สวัสดี {session.user.firstName} 👋
          </h2>
          <p className="text-black/60 mt-1">🪪 รหัสนักศึกษา: {session.user.studentCode}</p>
        </div>
        <Link href="/student/results" className="btn-gold">
          📊 ดูสรุปผลการเรียน
        </Link>
      </div>

      {notDone.length > 0 && (
        <div className="rounded-lg bg-amber-50 text-amber-800 px-4 py-3 mb-6 flex items-center gap-2">
          ℹ️ <strong>คุณยังเรียนไม่จบ!</strong> เหลืออีก <strong>{notDone.length}</strong> หน่วยการเรียนรู้
        </div>
      )}

      <h3 className="text-lg font-semibold mb-4">📚 หน่วยการเรียนรู้ของคุณ</h3>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {enriched.map(({ unit, prog, completed, pct }) => (
          <div key={unit.id} className={`card p-4 flex flex-col ${completed ? "ring-2 ring-emerald-400" : ""}`}>
            <div className="flex justify-between items-start mb-2">
              <h4 className="font-semibold">{unit.title}</h4>
              {completed && <span className="badge-success">✓ จบแล้ว</span>}
            </div>
            <p className="text-sm text-black/60 flex-1 mb-4">{unit.description}</p>

            <div className="mb-3">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-black/50">ความคืบหน้า</span>
                <span className="font-bold" style={{ color: "var(--teal)" }}>
                  {pct}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-black/10 overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${pct}%`, background: "var(--teal)" }} />
              </div>
            </div>

            <div className="flex justify-between text-xs mb-4 text-black/50">
              <span className={prog.pre_test_done ? "text-emerald-600 font-medium" : ""}>📋 ก่อนเรียน</span>
              <span className={prog.content_viewed ? "text-emerald-600 font-medium" : ""}>📖 เนื้อหา</span>
              <span className={prog.post_test_done ? "text-emerald-600 font-medium" : ""}>🏆 หลังเรียน</span>
            </div>

            <Link href={`/student/learn?unit_id=${unit.id}`} className={completed ? "btn-secondary" : "btn-primary"}>
              {completed ? "🔁 ทบทวนบทเรียน" : "▶ เริ่มเรียนเลย"}
            </Link>
          </div>
        ))}
        {enriched.length === 0 && (
          <p className="text-center text-black/40 py-10 col-span-full">ยังไม่มีหน่วยการเรียนรู้ในระบบ</p>
        )}
      </div>
    </div>
  );
}
