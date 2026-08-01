-- ============================================================
-- Edu System v2 — Supabase (PostgreSQL) schema
-- แปลงจาก MySQL (sql/schema.sql เดิม) ให้ใช้กับ Supabase
-- วิธีใช้: เปิด Supabase Dashboard -> SQL Editor -> วางไฟล์นี้ทั้งหมด -> Run
-- ============================================================

create extension if not exists pgcrypto;

-- ตารางผู้ใช้งาน (แอดมิน + นักเรียน)
create table if not exists users (
    id            bigint generated always as identity primary key,
    email         varchar(255) unique not null,
    password      varchar(255),               -- bcrypt hash, เฉพาะแอดมิน
    role          varchar(10) not null default 'student' check (role in ('admin','student')),
    google_id     varchar(100),
    first_name    varchar(100),
    last_name     varchar(100),
    student_code  varchar(50),
    profile_complete boolean default false,
    created_at    timestamptz default now()
);

-- หน่วยการเรียนรู้
create table if not exists units (
    id          bigint generated always as identity primary key,
    title       varchar(255) not null,
    description text,
    sort_order  int default 0,
    created_at  timestamptz default now()
);

-- สื่อการเรียนรู้
create table if not exists media (
    id          bigint generated always as identity primary key,
    unit_id     bigint not null references units(id) on delete cascade,
    title       varchar(255) not null,
    description text,
    media_type  varchar(10) default 'youtube' check (media_type in ('youtube','link','file','pdf','docx')),
    media_url   varchar(500) not null,
    youtube_id  varchar(50),
    file_path   varchar(500),
    sort_order  int default 0,
    created_at  timestamptz default now()
);

-- แบบทดสอบ
create table if not exists tests (
    id         bigint generated always as identity primary key,
    unit_id    bigint not null references units(id) on delete cascade,
    test_type  varchar(4) not null check (test_type in ('pre','post')),
    title      varchar(255) not null,
    created_at timestamptz default now()
);

-- ข้อสอบ
create table if not exists questions (
    id              bigint generated always as identity primary key,
    test_id         bigint not null references tests(id) on delete cascade,
    question_text   text not null,
    option_a        varchar(255),
    option_b        varchar(255),
    option_c        varchar(255),
    option_d        varchar(255),
    correct_answer  varchar(1) not null check (correct_answer in ('a','b','c','d')),
    sort_order      int default 0,
    points          int default 1
);

-- ผลการทำแบบทดสอบ
create table if not exists test_results (
    id               bigint generated always as identity primary key,
    user_id          bigint not null references users(id) on delete cascade,
    test_id          bigint not null references tests(id) on delete cascade,
    score            numeric(5,2) not null,
    max_score        int not null,
    total_questions  int not null,
    correct_answers  int not null,
    percentage       numeric(5,2) not null,
    status           varchar(4) not null check (status in ('pass','fail')),
    taken_at         timestamptz default now()
);

-- ความคืบหน้าของนักเรียนต่อหน่วย
create table if not exists unit_progress (
    id               bigint generated always as identity primary key,
    user_id          bigint not null references users(id) on delete cascade,
    unit_id          bigint not null references units(id) on delete cascade,
    pre_test_done    boolean default false,
    content_viewed   boolean default false,
    post_test_done   boolean default false,
    completed_at     timestamptz,
    unique (user_id, unit_id)
);

-- ข่าวสาร/ประกาศ
create table if not exists news (
    id            bigint generated always as identity primary key,
    title         varchar(255) not null,
    content       text not null,
    cover_image   varchar(500),
    start_date    date not null,
    end_date      date,
    is_published  boolean default true,
    created_at    timestamptz default now(),
    updated_at    timestamptz default now()
);

-- ข้อความติดต่อจากหน้า "ติดต่อเรา"
create table if not exists contact_messages (
    id         bigint generated always as identity primary key,
    name       varchar(255) not null,
    email      varchar(255) not null,
    subject    varchar(255),
    message    text not null,
    is_read    boolean default false,
    created_at timestamptz default now()
);

-- ตั้งค่าการทำแบบทดสอบใหม่ (retake) — เมื่อแอดมินรีเซ็ตผลสอบให้นักเรียน
-- สามารถกำหนดได้ว่าจะให้คะแนนเต็มตามปกติ หรือหักคะแนนกี่ % ในการทำครั้งถัดไป
create table if not exists retake_settings (
    id              bigint generated always as identity primary key,
    user_id         bigint not null references users(id) on delete cascade,
    test_id         bigint not null references tests(id) on delete cascade,
    penalty_percent int not null default 0 check (penalty_percent >= 0 and penalty_percent <= 100),
    created_at      timestamptz default now(),
    unique (user_id, test_id)
);

-- อัปเดต updated_at ของ news อัตโนมัติ
create or replace function set_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_news_updated_at on news;
create trigger trg_news_updated_at before update on news
for each row execute function set_updated_at();

-- ============================================================
-- Storage bucket สำหรับไฟล์สื่อการสอน (PDF/DOCX)
-- รันคำสั่งนี้ครั้งเดียวใน SQL editor เพื่อสร้าง bucket แบบ public
-- ============================================================
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

-- ============================================================
-- ผู้ดูแลระบบเริ่มต้น (ให้รัน scripts/create-admin.ts แทนหลัง deploy
-- หรือ insert ตรงนี้ด้วย hash ที่ generate เอง)
-- ============================================================
-- ตัวอย่าง: password = 123456 (โปรดเปลี่ยนหลัง deploy จริง)
-- insert into users (email, password, role)
-- values ('admin@edu.com', '$2y$10$REPLACE_WITH_BCRYPT_HASH', 'admin');
