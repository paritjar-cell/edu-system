// สคริปต์สร้างบัญชีแอดมินเริ่มต้น
// วิธีใช้ (รันในเครื่อง โดยตั้งค่า env ให้ครบก่อน):
//   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/create-admin.mjs admin@edu.com 123456
//
// หรือถ้ามีไฟล์ .env.local อยู่แล้ว ให้รันผ่าน:
//   npx dotenv -e .env.local -- node scripts/create-admin.mjs admin@edu.com 123456

import { createClient } from "@supabase/supabase-js";
import bcrypt from "bcryptjs";

const [, , email, password] = process.argv;

if (!email || !password) {
  console.error("วิธีใช้: node scripts/create-admin.mjs <email> <password>");
  process.exit(1);
}

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error("ต้องตั้งค่า SUPABASE_URL และ SUPABASE_SERVICE_ROLE_KEY ก่อนรันสคริปต์นี้");
  process.exit(1);
}

const supabase = createClient(url, key);

const hash = await bcrypt.hash(password, 10);

const { error } = await supabase.from("users").insert({
  email,
  password: hash,
  role: "admin",
});

if (error) {
  console.error("สร้างแอดมินไม่สำเร็จ:", error.message);
  process.exit(1);
}

console.log("✅ สร้างแอดมินสำเร็จ!");
console.log("Email:", email);
console.log("Password:", password);
console.log("⚠️  โปรดเปลี่ยนรหัสผ่านหลังเข้าสู่ระบบครั้งแรก");
