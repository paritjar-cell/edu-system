import { supabaseAdmin } from "@/lib/supabase";
import type { Question, Test, Unit } from "@/lib/types";
import { addTest, deleteTest, addQuestion, deleteQuestion } from "./actions";
import ConfirmDeleteForm from "@/app/components/confirm-delete-form";

export default async function TestsPage({
  searchParams,
}: {
  searchParams: Promise<{ unit_id?: string; error?: string }>;
}) {
  const { unit_id, error } = await searchParams;
  const unitId = Number(unit_id || 0);

  const db = supabaseAdmin();
  const { data: units } = await db.from("units").select("id, title").returns<Unit[]>();
  const { data: tests } = await db
    .from("tests")
    .select("*")
    .eq("unit_id", unitId)
    .order("test_type")
    .returns<Test[]>();

  const testsWithQuestions = await Promise.all(
    (tests ?? []).map(async (t) => {
      const { data: qs } = await db
        .from("questions")
        .select("*")
        .eq("test_id", t.id)
        .order("sort_order")
        .returns<Question[]>();
      const totalPoints = (qs ?? []).reduce((s, q) => s + (q.points || 0), 0);
      return { test: t, questions: qs ?? [], totalPoints };
    })
  );

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">จัดการแบบทดสอบ</h2>

      {error && (
        <div className="mb-4 rounded-lg bg-rose-50 text-rose-700 px-3 py-2 text-sm">{error}</div>
      )}

      <div className="card p-4 mb-6">
        <h3 className="font-semibold mb-3">สร้างแบบทดสอบใหม่</h3>
        <form action={addTest} className="grid md:grid-cols-12 gap-2">
          <select name="unit_id" required defaultValue={unitId || ""} className="input md:col-span-4">
            <option value="">-- เลือกหน่วย --</option>
            {(units ?? []).map((u) => (
              <option key={u.id} value={u.id}>
                {u.title}
              </option>
            ))}
          </select>
          <select name="test_type" required className="input md:col-span-3">
            <option value="pre">ก่อนเรียน</option>
            <option value="post">หลังเรียน</option>
          </select>
          <input name="title" required placeholder="ชื่อแบบทดสอบ*" className="input md:col-span-3" />
          <button className="btn-primary md:col-span-2">สร้าง</button>
        </form>
      </div>

      {testsWithQuestions.map(({ test, questions, totalPoints }) => (
        <div key={test.id} className="card p-4 mb-4">
          <div className="flex justify-between items-start flex-wrap gap-2 mb-3">
            <h3 className="font-semibold flex items-center gap-2 flex-wrap">
              {test.title}
              <span className={test.test_type === "pre" ? "badge-info" : "badge-success"}>
                {test.test_type === "pre" ? "ก่อนเรียน" : "หลังเรียน"}
              </span>
              <span className="badge-secondary">{questions.length} ข้อ</span>
              <span className="badge-info">{totalPoints} คะแนน</span>
            </h3>
            <ConfirmDeleteForm
              action={deleteTest}
              hidden={{ id: test.id, unit_id: unitId }}
              confirmText="ลบแบบทดสอบทั้งหมด?"
            />
          </div>

          <hr className="my-3" />
          <h4 className="text-sm font-semibold mb-2">เพิ่มข้อสอบ</h4>
          <form action={addQuestion} className="space-y-2">
            <input type="hidden" name="test_id" value={test.id} />
            <input type="hidden" name="unit_id" value={unitId} />
            <textarea name="question_text" placeholder="โจทย์*" required className="input" />
            <div className="grid md:grid-cols-2 gap-2">
              <input name="option_a" placeholder="ก.*" required className="input" />
              <input name="option_b" placeholder="ข.*" required className="input" />
              <input name="option_c" placeholder="ค.*" required className="input" />
              <input name="option_d" placeholder="ง.*" required className="input" />
            </div>
            <div className="grid md:grid-cols-4 gap-2">
              <select name="correct_answer" required className="input">
                <option value="a">ก. ถูก</option>
                <option value="b">ข. ถูก</option>
                <option value="c">ค. ถูก</option>
                <option value="d">ง. ถูก</option>
              </select>
              <input name="sort_order" type="number" defaultValue={0} placeholder="ลำดับ" className="input" />
              <input name="points" type="number" defaultValue={1} min={1} placeholder="คะแนน" className="input" />
              <button className="btn-primary">เพิ่มข้อ</button>
            </div>
          </form>

          {questions.length > 0 && (
            <div className="overflow-x-auto mt-4">
              <table className="w-full text-sm">
                <thead className="text-left text-black/50 border-b">
                  <tr>
                    <th className="py-2 pr-2">#</th>
                    <th className="py-2 pr-2">โจทย์</th>
                    <th className="py-2 pr-2">ตอบ</th>
                    <th className="py-2 pr-2">คะแนน</th>
                    <th className="py-2 pr-2"></th>
                  </tr>
                </thead>
                <tbody>
                  {questions.map((q) => (
                    <tr key={q.id} className="border-b last:border-0">
                      <td className="py-2 pr-2">{q.sort_order}</td>
                      <td className="py-2 pr-2">{q.question_text}</td>
                      <td className="py-2 pr-2">
                        <span className="badge-success">{q.correct_answer.toUpperCase()}</span>
                      </td>
                      <td className="py-2 pr-2">{q.points}</td>
                      <td className="py-2 pr-2">
                        <ConfirmDeleteForm
                          action={deleteQuestion}
                          hidden={{ id: q.id, unit_id: unitId }}
                          label="×"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
