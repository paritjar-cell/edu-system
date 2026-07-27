const steps = [
  { title: "1. เข้าสู่ระบบ", desc: "นักเรียนเข้าสู่ระบบด้วยบัญชี Google ส่วนแอดมินเข้าด้วยอีเมล/รหัสผ่าน" },
  { title: "2. กรอกข้อมูลส่วนตัว", desc: "นักเรียนใหม่กรอกชื่อ-นามสกุล และรหัสนักศึกษาในการเข้าใช้งานครั้งแรก" },
  { title: "3. ทำแบบทดสอบก่อนเรียน", desc: "ทำแบบทดสอบก่อนเรียนของแต่ละหน่วย (ถ้ามี)" },
  { title: "4. ศึกษาเนื้อหา", desc: "ดูวิดีโอ เอกสาร หรือลิงก์สื่อการสอนของหน่วยนั้น ๆ" },
  { title: "5. ทำแบบทดสอบหลังเรียน", desc: "ทำแบบทดสอบหลังเรียนเพื่อวัดผลความเข้าใจ เกณฑ์ผ่าน 60%" },
  { title: "6. ดูผลการเรียน", desc: "ตรวจสอบคะแนนและความคืบหน้าทั้งหมดได้ที่หน้าสรุปผลการเรียน" },
];

export default function GuidePage() {
  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">คู่มือการใช้งาน</h1>
      <div className="space-y-4">
        {steps.map((s) => (
          <div key={s.title} className="card p-4">
            <h3 className="font-semibold">{s.title}</h3>
            <p className="text-black/60 text-sm mt-1">{s.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
