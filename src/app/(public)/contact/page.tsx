import { submitContact } from "./actions";

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; err?: string }>;
}) {
  const { ok, err } = await searchParams;

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-2">ติดต่อเรา</h1>
      <p className="text-black/60 mb-8">มีคำถามหรือข้อเสนอแนะ ติดต่อทีมงานของเราได้ตามช่องทางด้านล่าง</p>

      <div className="grid md:grid-cols-3 gap-4 mb-8 text-sm">
        <div className="card p-4">
          <div className="font-semibold mb-1">✉️ อีเมล</div>
          <div className="text-black/60">contact@yourdomain.ac.th</div>
        </div>
        <div className="card p-4">
          <div className="font-semibold mb-1">📞 โทรศัพท์</div>
          <div className="text-black/60">0-2xxx-xxxx</div>
        </div>
        <div className="card p-4">
          <div className="font-semibold mb-1">🕒 เวลาทำการ</div>
          <div className="text-black/60">จันทร์ - ศุกร์ 08:30 - 16:30 น.</div>
        </div>
      </div>

      <div className="card p-6">
        <h2 className="text-xl font-semibold mb-4">ส่งข้อความถึงเรา</h2>

        {ok && (
          <div className="mb-4 rounded-lg bg-emerald-50 text-emerald-700 px-3 py-2 text-sm">
            ส่งข้อความเรียบร้อยแล้ว ทีมงานจะติดต่อกลับโดยเร็วที่สุด
          </div>
        )}
        {err && (
          <div className="mb-4 rounded-lg bg-rose-50 text-rose-700 px-3 py-2 text-sm">
            {err === "email" ? "รูปแบบอีเมลไม่ถูกต้อง" : "กรุณากรอกชื่อ อีเมล และข้อความให้ครบถ้วน"}
          </div>
        )}

        <form action={submitContact} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">ชื่อ *</label>
              <input name="name" required className="input" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">อีเมล *</label>
              <input type="email" name="email" required className="input" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">หัวข้อ</label>
            <input name="subject" className="input" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">ข้อความ *</label>
            <textarea name="message" required rows={5} className="input" />
          </div>
          <button type="submit" className="btn-primary">ส่งข้อความ</button>
        </form>
      </div>
    </div>
  );
}
