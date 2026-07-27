import { supabaseAdmin } from "@/lib/supabase";
import type { Unit } from "@/lib/types";
import Link from "next/link";

export default async function PreviewPage() {
  const db = supabaseAdmin();
  const { data: units } = await db.from("units").select("*").order("sort_order").returns<Unit[]>();

  const withMax = await Promise.all(
    (units ?? []).map(async (u) => {
      const { data: tests } = await db.from("tests").select("id").eq("unit_id", u.id);
      let maxScore = 0;
      for (const t of tests ?? []) {
        const { data: qs } = await db.from("questions").select("points").eq("test_id", t.id);
        maxScore += (qs ?? []).reduce((s, q) => s + (q.points || 0), 0);
      }
      return { unit: u, maxScore };
    })
  );

  return (
    <div className="p-6">
      <div className="rounded-lg bg-amber-50 text-amber-800 px-4 py-3 mb-6 flex justify-between items-center flex-wrap gap-2">
        <strong>โหมดพรีวิว (มุมมองนักเรียน)</strong> — การทำแบบทดสอบจะไม่ถูกเก็บคะแนน
        <Link href="/admin/dashboard" className="btn-secondary !py-1 !px-3 text-sm">
          กลับแดชบอร์ด
        </Link>
      </div>

      <h2 className="text-2xl font-bold mb-6">หน่วยการเรียนรู้</h2>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {withMax.map(({ unit, maxScore }) => (
          <div key={unit.id} className="card p-4 flex flex-col">
            <h3 className="font-semibold mb-1">{unit.title}</h3>
            <p className="text-sm text-black/60 flex-1 mb-3">{unit.description}</p>
            {maxScore > 0 && <p className="text-sm mb-3">คะแนนเต็ม: {maxScore} คะแนน</p>}
            <Link href={`/student/learn?unit_id=${unit.id}&preview=1`} className="btn-primary">
              ▶ เริ่มเรียน
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
