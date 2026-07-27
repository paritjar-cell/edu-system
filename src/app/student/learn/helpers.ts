import { supabaseAdmin } from "@/lib/supabase";

export async function markContentViewed(userId: number, unitId: number) {
  const db = supabaseAdmin();
  await db
    .from("unit_progress")
    .upsert({ user_id: userId, unit_id: unitId, content_viewed: true }, { onConflict: "user_id,unit_id" });
}
