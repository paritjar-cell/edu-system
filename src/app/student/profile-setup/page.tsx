import ProfileSetupForm from "./profile-form";

export default function ProfileSetupPage() {
  return (
    <div className="max-w-md mx-auto">
      <div className="card p-8">
        <div className="text-center mb-6">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center text-4xl bg-gradient-to-br from-[var(--brass-light)] to-[var(--brass-deep)]">
            🎓
          </div>
          <h2 className="text-xl font-bold">ยินดีต้อนรับ!</h2>
          <p className="text-black/60 text-sm mt-1">กรุณากรอกข้อมูลส่วนตัวเพื่อดำเนินการต่อ</p>
        </div>
        <ProfileSetupForm />
      </div>
    </div>
  );
}
