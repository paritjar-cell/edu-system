import { createClient } from "@supabase/supabase-js";

// ใช้ Service Role Key ฝั่ง server เท่านั้น (ห้าม expose ไปฝั่ง client)
// เพราะระบบนี้ทำ authorization เองผ่าน NextAuth + ตาราง users ของเราเอง
// ไม่ได้พึ่ง Supabase Auth / RLS ตรง ๆ (เหมือนระบบเดิมที่ใช้ PDO ฝั่ง server)
export function supabaseAdmin() {
  const url = process.env.SUPABASE_URL!;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  if (!url || !key) {
    throw new Error(
      "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables"
    );
  }
  return createClient(url, key, {
    auth: { persistSession: false },
  });
}
