import { supabaseAdmin } from "@/lib/supabase";
import { formatDate } from "@/lib/utils";
import type { NewsItem } from "@/lib/types";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function PublicNewsPage() {
  const db = supabaseAdmin();
  const today = new Date().toISOString().slice(0, 10);
  const { data: news } = await db
    .from("news")
    .select("*")
    .eq("is_published", true)
    .lte("start_date", today)
    .or(`end_date.is.null,end_date.gte.${today}`)
    .order("start_date", { ascending: false })
    .returns<NewsItem[]>();

  const items = news ?? [];

  return (
    <div>
      <h1 className="text-3xl font-bold mb-2">ข่าวสารและประกาศ</h1>
      <p className="text-black/60 mb-8">ติดตามข่าวสาร ประกาศ และกิจกรรมล่าสุดของเรา</p>

      {items.length === 0 ? (
        <div className="card p-10 text-center text-black/50">ยังไม่มีข่าวสารในขณะนี้</div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((n) => (
            <div key={n.id} className="card overflow-hidden">
              <div className="h-36 bg-gradient-to-br from-[var(--teal)] to-[var(--brass)]">
                {n.cover_image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={n.cover_image} alt={n.title} className="w-full h-full object-cover" />
                )}
              </div>
              <div className="p-4">
                <div className="text-xs text-black/50 mb-1">
                  {formatDate(n.start_date)}
                  {n.end_date ? ` – ${formatDate(n.end_date)}` : ""}
                </div>
                <h3 className="font-semibold mb-1">{n.title}</h3>
                <p className="text-sm text-black/60 line-clamp-3">{n.content}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
