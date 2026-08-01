-- Migration: เพิ่มตาราง retake_settings สำหรับระบบ "หัก" คะแนนเมื่อรีเซ็ตให้ทำแบบทดสอบใหม่
-- รันไฟล์นี้ใน Supabase SQL Editor ครั้งเดียว ถ้าฐานข้อมูลของคุณสร้างไว้ก่อนหน้านี้แล้ว
-- (ถ้าเพิ่งสร้างฐานข้อมูลใหม่จาก schema.sql ล่าสุด ไม่ต้องรันไฟล์นี้ซ้ำ)

create table if not exists retake_settings (
    id              bigint generated always as identity primary key,
    user_id         bigint not null references users(id) on delete cascade,
    test_id         bigint not null references tests(id) on delete cascade,
    penalty_percent int not null default 0 check (penalty_percent >= 0 and penalty_percent <= 100),
    created_at      timestamptz default now(),
    unique (user_id, test_id)
);
