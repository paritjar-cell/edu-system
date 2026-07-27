import { supabaseAdmin } from "@/lib/supabase";
import { addUnit, deleteUnit } from "./actions";
import UnitRow from "./unit-row";
import type { Unit } from "@/lib/types";

export default async function UnitsPage() {
  const db = supabaseAdmin();
  const { data: units } = await db.from("units").select("*").order("sort_order").returns<Unit[]>();

  const counts = new Map<number, { media: number; tests: number }>();
  for (const u of units ?? []) {
    const [{ count: mediaCount }, { count: testCount }] = await Promise.all([
      db.from("media").select("*", { count: "exact", head: true }).eq("unit_id", u.id),
      db.from("tests").select("*", { count: "exact", head: true }).eq("unit_id", u.id),
    ]);
    counts.set(u.id, { media: mediaCount ?? 0, tests: testCount ?? 0 });
  }

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">จัดการหน่วยการเรียนรู้</h2>

      <div className="card p-4 mb-6">
        <h3 className="font-semibold mb-3">เพิ่มหน่วยการเรียนรู้</h3>
        <form action={addUnit} className="grid md:grid-cols-12 gap-2">
          <input name="title" required placeholder="ชื่อหน่วย*" className="input md:col-span-4" />
          <input name="description" required placeholder="คำอธิบาย*" className="input md:col-span-5" />
          <input name="sort_order" type="number" defaultValue={0} placeholder="ลำดับ" className="input md:col-span-1" />
          <button className="btn-primary md:col-span-2">เพิ่ม</button>
        </form>
        <small className="text-black/40">* ต้องกรอกทุกช่อง</small>
      </div>

      <div className="card p-4">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-black/50 border-b">
              <tr>
                <th className="py-2 pr-4">ลำดับ</th>
                <th className="py-2 pr-4">ชื่อ</th>
                <th className="py-2 pr-4">คำอธิบาย</th>
                <th className="py-2 pr-4">สื่อ</th>
                <th className="py-2 pr-4">แบบทดสอบ</th>
                <th className="py-2 pr-4">จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {(units ?? []).map((u) => (
                <UnitRow key={u.id} unit={u} counts={counts.get(u.id)!} deleteUnit={deleteUnit} />
              ))}
              {(units ?? []).length === 0 && (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-black/40">
                    ยังไม่มีหน่วยการเรียนรู้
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
