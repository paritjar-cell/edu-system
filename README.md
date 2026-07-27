# E-Learning System (Next.js + Supabase)

ระบบนี้ถูกแปลงมาจากระบบเดิม (PHP + MySQL) ให้เป็น **Next.js 15 (App Router)**
พร้อมฐานข้อมูล **Supabase (PostgreSQL)** และรองรับการ deploy บน **Vercel** ได้โดยตรง

## สิ่งที่ทำได้ในระบบ

- **แอดมิน**: เข้าสู่ระบบด้วยอีเมล/รหัสผ่าน, จัดการหน่วยการเรียนรู้, สื่อการสอน
  (YouTube / ลิงก์ / อัปโหลดไฟล์ PDF-DOCX ผ่าน Supabase Storage), แบบทดสอบและข้อสอบ,
  ดูผลคะแนนนักเรียน, ดูข้อมูลนักศึกษารายบุคคล, จัดการข่าวสาร, และโหมดพรีวิวมุมมองนักเรียน
- **นักเรียน**: เข้าสู่ระบบด้วย Google, กรอกโปรไฟล์ครั้งแรก, เรียนตามขั้นตอน
  (ทดสอบก่อนเรียน → เนื้อหา → ทดสอบหลังเรียน), ระบบตรวจข้อสอบและบันทึกคะแนนอัตโนมัติ,
  ดูสรุปผลการเรียนของตัวเอง
- **หน้าสาธารณะ**: เกี่ยวกับ, คู่มือ, ข่าวสาร, ติดต่อเรา (พร้อมฟอร์มส่งข้อความเข้า DB)

---

## ขั้นตอนการติดตั้ง (Deploy จริง)

### 1) ตั้งค่า Supabase

1. สร้างโปรเจกต์ใหม่ที่ [supabase.com](https://supabase.com)
2. ไปที่ **SQL Editor** → วางเนื้อหาทั้งหมดในไฟล์ `supabase/schema.sql` → กด Run
   - จะได้ตารางทั้งหมด (`users`, `units`, `media`, `tests`, `questions`,
     `test_results`, `unit_progress`, `news`, `contact_messages`)
   - และสร้าง Storage bucket ชื่อ `media` (public) ให้อัตโนมัติ
3. ไปที่ **Project Settings → API** แล้วคัดลอกค่า:
   - `Project URL` → ใช้เป็น `SUPABASE_URL`
   - `service_role` key (ไม่ใช่ anon key!) → ใช้เป็น `SUPABASE_SERVICE_ROLE_KEY`
   > service_role key มีสิทธิ์เต็ม ห้ามใส่ในโค้ดฝั่ง client หรือ commit ขึ้น git
   > โปรเจกต์นี้ใช้ค่านี้เฉพาะฝั่ง server (Server Components / Server Actions) เท่านั้น

### 2) ตั้งค่า Google OAuth (สำหรับนักเรียน login)

1. ไปที่ [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
2. สร้าง OAuth 2.0 Client ID ประเภท "Web application"
3. เพิ่ม Authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google` (สำหรับทดสอบในเครื่อง)
   - `https://YOUR_DOMAIN/api/auth/callback/google` (โดเมนจริงหลัง deploy บน Vercel)
4. คัดลอก Client ID และ Client Secret

### 3) ตั้งค่า Environment Variables

คัดลอก `.env.example` เป็น `.env.local` แล้วกรอกค่าให้ครบ (ดูรายละเอียดในไฟล์)

ค่าที่ต้องมี: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `GOOGLE_CLIENT_ID`,
`GOOGLE_CLIENT_SECRET`, `AUTH_SECRET`, `NEXTAUTH_URL`

สร้างค่า `AUTH_SECRET` ด้วยคำสั่ง:
```bash
npx auth secret
```

### 4) รันทดสอบในเครื่อง

```bash
npm install
npm run dev
```

เปิด http://localhost:3000

### 5) สร้างบัญชีแอดมินคนแรก

```bash
SUPABASE_URL=https://xxxx.supabase.co SUPABASE_SERVICE_ROLE_KEY=xxxx \
  node scripts/create-admin.mjs admin@edu.com รหัสผ่านของคุณ
```

### 6) Deploy บน Vercel

1. Push โค้ดขึ้น GitHub
2. ไปที่ [vercel.com](https://vercel.com) → New Project → เลือก repo นี้
3. ที่หน้า Configure Project → ใส่ Environment Variables ให้ครบ 6 ตัวตามข้อ 3
   (ตั้ง `NEXTAUTH_URL` เป็นโดเมน Vercel ที่จะได้ เช่น `https://your-app.vercel.app`)
4. กด Deploy
5. กลับไปที่ Google Cloud Console → เพิ่ม redirect URI ของโดเมนจริงตามข้อ 2
6. รันสคริปต์สร้างแอดมิน (ข้อ 5) โดยชี้ไปที่ Supabase โปรเจกต์เดียวกัน

---

## โครงสร้างโปรเจกต์ (ส่วนสำคัญ)

```
src/
  app/
    page.tsx                 # หน้า login (แอดมิน/นักเรียน)
    (public)/                # หน้าสาธารณะ: about, guide, news, contact
    admin/                    # เฉพาะแอดมิน (มี layout guard)
      dashboard/ units/ media/ tests/ scores/ students/ news/ preview/
    student/                  # เฉพาะนักเรียน (มี layout guard)
      profile-setup/ dashboard/ learn/ results/
    api/auth/[...nextauth]/   # NextAuth route handler
  lib/
    auth.ts                   # การตั้งค่า NextAuth (admin credentials + Google)
    supabase.ts                # Supabase client (service role, server-only)
    guards.ts                  # requireAdmin / requireStudent
    types.ts                   # TypeScript types ของตาราง DB
supabase/
  schema.sql                  # SQL schema สำหรับรันใน Supabase
scripts/
  create-admin.mjs            # สคริปต์สร้างบัญชีแอดมิน
```

## หมายเหตุด้านการออกแบบ

- ระบบสิทธิ์การเข้าถึงใช้ NextAuth (JWT session) ร่วมกับตาราง `users` ของเราเอง
  ไม่ได้ใช้ Supabase Auth / RLS โดยตรง — ทุก query ฝั่ง server ใช้ service role key
  และมีการเช็คสิทธิ์ (`requireAdmin` / `requireStudent`) ในทุกหน้าที่เกี่ยวข้อง
- ไฟล์สื่อการสอน (PDF/DOCX) อัปโหลดขึ้น Supabase Storage bucket `media` (public)
  แทนการเก็บไฟล์ในเซิร์ฟเวอร์ (ซึ่งใช้ไม่ได้บน Vercel เพราะ serverless filesystem
  เป็นแบบชั่วคราว)
- UI ออกแบบใหม่ด้วย Tailwind CSS ให้ทันสมัยและเรียบง่าย (ไม่ได้ copy CSS เดิมแบบ
  pixel-perfect) สามารถปรับสี/ธีมได้ที่ `src/app/globals.css`
