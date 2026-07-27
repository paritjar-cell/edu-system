import { supabaseAdmin } from "@/lib/supabase";
import type { Media, Unit } from "@/lib/types";
import MediaForm from "./media-form";
import { deleteMedia } from "./actions";
import ConfirmDeleteForm from "@/app/components/confirm-delete-form";

const typeBadge: Record<string, string> = {
  youtube: "badge-danger",
  pdf: "badge-danger",
  docx: "badge-info",
  doc: "badge-info",
  link: "badge-secondary",
  file: "badge-secondary",
};

export default async function MediaPage({
  searchParams,
}: {
  searchParams: Promise<{ unit_id?: string; error?: string }>;
}) {
  const { unit_id, error } = await searchParams;
  const unitId = Number(unit_id || 0);

  const db = supabaseAdmin();
  const { data: units } = await db.from("units").select("*").order("sort_order").returns<Unit[]>();
  const { data: media } = await db
    .from("media")
    .select("*")
    .eq("unit_id", unitId)
    .order("sort_order")
    .returns<Media[]>();

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">จัดการสื่อการเรียนรู้</h2>

      {error && <div className="mb-4 rounded-lg bg-rose-50 text-rose-700 px-3 py-2 text-sm">{error}</div>}

      <div className="card p-4 mb-6">
        <h3 className="font-semibold mb-3">เพิ่มสื่อ</h3>
        <MediaForm units={units ?? []} unitId={unitId} />
      </div>

      <div className="card p-4">
        {(!media || media.length === 0) ? (
          <p className="text-center text-black/40 py-6">ยังไม่มีสื่อการสอน</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-black/50 border-b">
                <tr>
                  <th className="py-2 pr-4">ลำดับ</th>
                  <th className="py-2 pr-4">ชื่อ</th>
                  <th className="py-2 pr-4">ประเภท</th>
                  <th className="py-2 pr-4">Preview</th>
                  <th className="py-2 pr-4">จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {media.map((m) => (
                  <tr key={m.id} className="border-b last:border-0">
                    <td className="py-2 pr-4">{m.sort_order}</td>
                    <td className="py-2 pr-4">{m.title}</td>
                    <td className="py-2 pr-4">
                      <span className={typeBadge[m.media_type] || "badge-secondary"}>
                        {m.media_type.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-2 pr-4">
                      {m.youtube_id ? (
                        <a
                          href={`https://youtube.com/watch?v=${m.youtube_id}`}
                          target="_blank"
                          className="text-[var(--teal)] hover:underline"
                        >
                          ▶ ดู
                        </a>
                      ) : (
                        <a href={m.media_url} target="_blank" className="text-[var(--teal)] hover:underline">
                          เปิด
                        </a>
                      )}
                    </td>
                    <td className="py-2 pr-4">
                      <ConfirmDeleteForm
                        action={deleteMedia}
                        hidden={{ id: m.id, unit_id: unitId }}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
