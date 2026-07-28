import { supabaseAdmin } from "@/lib/supabase";
import type { NewsItem } from "@/lib/types";
import { addNews } from "./actions";
import NewsRow from "./news-row";

const errorMessages: Record<string, string> = {
  required: "กรุณากรอกหัวข้อ เนื้อหา และวันที่เริ่มต้นให้ครบถ้วน",
  daterange: "วันที่สิ้นสุดต้องไม่มาก่อนวันที่เริ่มต้น",
};

export default async function AdminNewsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const db = supabaseAdmin();
  const { data: news } = await db
    .from("news")
    .select("*")
    .order("start_date", { ascending: false })
    .returns<NewsItem[]>();

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">จัดการข่าวสาร/ประกาศ</h2>

      {error && (
        <div className="mb-4 rounded-lg bg-rose-50 text-rose-700 px-3 py-2 text-sm">
          {errorMessages[error] || decodeURIComponent(error)}
        </div>
      )}

      <div className="card p-4 mb-6">
        <h3 className="font-semibold mb-3">เพิ่มข่าวสาร</h3>
        <form action={addNews} encType="multipart/form-data" className="space-y-3">
          <div className="grid md:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">หัวข้อข่าว *</label>
              <input name="title" required className="input" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">รูปปก</label>
              <input name="cover_image" placeholder="วาง URL รูป (ไม่บังคับ)" className="input mb-2" />
              <input type="file" name="cover_image_file" accept="image/*" className="input" />
              <small className="text-black/40">อัปโหลดไฟล์รูป หรือใส่ URL อย่างใดอย่างหนึ่ง (ถ้าอัปโหลดไฟล์จะใช้ไฟล์แทน URL)</small>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">เนื้อหา *</label>
            <textarea name="content" required rows={4} className="input" />
          </div>
          <div className="grid md:grid-cols-3 gap-3 items-end">
            <div>
              <label className="block text-sm font-medium mb-1">วันที่เริ่มต้น *</label>
              <input type="date" name="start_date" required className="input" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">วันที่สิ้นสุด</label>
              <input type="date" name="end_date" className="input" />
            </div>
            <label className="flex items-center gap-2 text-sm mb-2">
              <input type="checkbox" name="is_published" defaultChecked />
              เผยแพร่ทันที
            </label>
          </div>
          <button className="btn-primary">เพิ่มข่าวสาร</button>
        </form>
      </div>

      <div className="space-y-3">
        {(news ?? []).map((n) => (
          <NewsRow key={n.id} item={n} />
        ))}
        {(news ?? []).length === 0 && <p className="text-center text-black/40 py-6">ยังไม่มีข่าวสาร</p>}
      </div>
    </div>
  );
}
