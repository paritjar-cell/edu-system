import { supabaseAdmin } from "@/lib/supabase";
import { auth } from "@/lib/auth";
import type { Media, Question, Unit, UnitProgress } from "@/lib/types";
import Link from "next/link";
import { redirect } from "next/navigation";
import { markContentViewed } from "./helpers";
import { finishUnit } from "./actions";
import TestTake from "./test-take";
import { isProfileActuallyComplete } from "@/lib/guards";
import { getUnitTest } from "@/lib/db-helpers";

const MEDIA_ICON: Record<string, string> = {
  pdf: "📄",
  docx: "📝",
  doc: "📝",
  link: "🔗",
};

export default async function LearnPage({
  searchParams,
}: {
  searchParams: Promise<{ unit_id?: string; step?: string; preview?: string }>;
}) {
  const { unit_id, step: stepParam, preview: previewParam } = await searchParams;
  const unitId = Number(unit_id || 0);
  const preview = previewParam === "1";

  const session = await auth();
  if (!session) redirect("/");
  if (session.user.role === "admin" && !preview) redirect("/admin/dashboard");
  if (session.user.role === "student" && !session.user.profileComplete) {
    const actuallyComplete = await isProfileActuallyComplete(session.user.id);
    if (!actuallyComplete) redirect("/student/profile-setup");
  }

  const db = supabaseAdmin();
  const { data: unit } = await db.from("units").select("*").eq("id", unitId).maybeSingle<Unit>();
  if (!unit) {
    redirect(session.user.role === "admin" ? "/admin/units" : "/student/dashboard");
  }

  const { data: media } = await db
    .from("media")
    .select("*")
    .eq("unit_id", unitId)
    .order("sort_order")
    .returns<Media[]>();

  const pre = await getUnitTest(unitId, "pre");
  const post = await getUnitTest(unitId, "post");

  let progress: Pick<UnitProgress, "pre_test_done" | "content_viewed" | "post_test_done"> = {
    pre_test_done: false,
    content_viewed: false,
    post_test_done: false,
  };
  if (!preview) {
    const { data: prog } = await db
      .from("unit_progress")
      .select("*")
      .eq("user_id", Number(session.user.id))
      .eq("unit_id", unitId)
      .maybeSingle();
    if (prog) progress = prog;
  }

  let step = stepParam || "content";
  if (step === "pre" && !pre) step = "content";
  if (step === "post" && !post) step = "done";
  // ถ้าไม่ได้ระบุ step มา (เช่น กด "เริ่มเรียนเลย" จากแดชบอร์ด) และหน่วยนี้มี
  // แบบทดสอบก่อนเรียนที่ยังไม่ได้ทำ ให้เริ่มที่แบบทดสอบก่อนเรียนก่อนเสมอ
  // แทนที่จะข้ามตรงไปที่เนื้อหาทันที
  if (!stepParam && pre && !progress.pre_test_done) {
    step = "pre";
  }

  if (step === "content" && !preview && !progress.content_viewed) {
    await markContentViewed(Number(session.user.id), unitId);
  }

  const steps: { key: string; label: string; enabled: boolean; done: boolean }[] = [
    { key: "pre", label: "ก่อนเรียน", enabled: !!pre, done: !!progress.pre_test_done },
    { key: "content", label: "เนื้อหา", enabled: true, done: !!progress.content_viewed },
    { key: "post", label: "หลังเรียน", enabled: !!post, done: !!progress.post_test_done },
  ];

  const previewQs = preview ? "&preview=1" : "";

  let preQuestions: Question[] = [];
  if (step === "pre" && pre) {
    const { data } = await db.from("questions").select("*").eq("test_id", pre.id).order("sort_order").returns<Question[]>();
    preQuestions = data ?? [];
  }
  let postQuestions: Question[] = [];
  if (step === "post" && post) {
    const { data } = await db.from("questions").select("*").eq("test_id", post.id).order("sort_order").returns<Question[]>();
    postQuestions = data ?? [];
  }

  return (
    <div>
      <nav className="text-sm text-black/50 mb-6">
        <Link href="/student/dashboard" className="hover:underline">หน้าหลัก</Link>
        {" / "}
        <span className="text-black/80">{unit.title}</span>
      </nav>

      <div className="flex justify-between mb-8">
        {steps.map((s, i) => {
          const active = s.key === step;
          return (
            <div key={s.key} className="flex-1 text-center">
              <div
                className={`w-10 h-10 rounded-full mx-auto flex items-center justify-center font-bold text-sm ${
                  active
                    ? "text-white"
                    : s.done
                    ? "bg-emerald-500 text-white"
                    : "bg-black/10 text-black/40"
                }`}
                style={active ? { background: "var(--teal)" } : {}}
              >
                {s.done && !active ? "✓" : i + 1}
              </div>
              <small className={`block mt-1 ${active ? "font-medium" : "text-black/50"}`}>
                {s.enabled ? s.label : "(ข้าม)"}
              </small>
            </div>
          );
        })}
      </div>

      {step === "pre" && pre && (
        <TestTake test={pre} questions={preQuestions} type="pre" unitId={unitId} preview={preview} />
      )}

      {step === "content" && (
        <div>
          <div className="card p-6 mb-4">
            <h3 className="text-xl font-bold mb-1">{unit.title}</h3>
            <p className="text-black/60 whitespace-pre-line">{unit.description}</p>
          </div>

          {(!media || media.length === 0) ? (
            <div className="card p-10 text-center text-black/50 mb-4">
              📚 ยังไม่มีสื่อการสอน — โปรดตรวจสอบภายหลัง
            </div>
          ) : (
            media.map((m) => (
              <div key={m.id} className="card p-6 mb-3">
                <h4 className="font-semibold mb-3">{m.title}</h4>
                {m.youtube_id ? (
                  <div className="aspect-video mb-3 rounded-lg overflow-hidden">
                    <iframe
                      src={`https://www.youtube.com/embed/${m.youtube_id}`}
                      allowFullScreen
                      className="w-full h-full"
                    />
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-3 rounded-lg bg-black/5 p-3 flex-wrap">
                    <div>
                      <h5 className="font-medium">
                        {MEDIA_ICON[m.media_type] || "📎"}{" "}
                        {m.media_type === "pdf"
                          ? "ไฟล์ PDF"
                          : m.media_type === "docx" || m.media_type === "doc"
                          ? "ไฟล์เอกสาร Word"
                          : m.media_type === "link"
                          ? "ลิงก์ภายนอก"
                          : m.media_type === "youtube"
                          ? "วิดีโอ YouTube"
                          : "ไฟล์แนบ"}
                      </h5>
                    </div>
                    <a href={m.media_url} target="_blank" className="btn-primary !py-1.5 !px-3 text-sm">
                      เปิด / ดาวน์โหลด
                    </a>
                  </div>
                )}
                {m.description && <p className="text-sm text-black/60 mt-2">{m.description}</p>}
              </div>
            ))
          )}

          <div className="text-right mt-6">
            {post ? (
              <Link href={`/student/learn?unit_id=${unitId}&step=post${previewQs}`} className="btn-primary">
                ถัดไป: ทำแบบทดสอบหลังเรียน →
              </Link>
            ) : preview ? (
              <Link href="/admin/dashboard" className="btn-primary">
                จบหน่วยการเรียนรู้ 🎉 (โหมดพรีวิว)
              </Link>
            ) : (
              <form action={finishUnit}>
                <input type="hidden" name="unit_id" value={unitId} />
                <button type="submit" className="btn-primary">
                  ✅ เรียนจบแล้ว — จบหน่วยการเรียนรู้นี้
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {step === "post" && post && (
        <TestTake test={post} questions={postQuestions} type="post" unitId={unitId} preview={preview} />
      )}

      {step === "done" && (
        <div className="card p-10 text-center">
          <div className="text-6xl mb-3">🎊</div>
          <h2 className="text-2xl font-bold text-emerald-600 mb-2">ยินดีด้วย!</h2>
          <p className="text-black/60 mb-6">
            คุณเรียนจบหน่วย <strong className="text-black">{unit.title}</strong> แล้ว
          </p>
          <Link href="/student/dashboard" className="btn-primary">
            🏠 กลับหน้าหลัก
          </Link>
        </div>
      )}
    </div>
  );
}
