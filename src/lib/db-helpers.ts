import { supabaseAdmin } from "@/lib/supabase";
import type { Test } from "@/lib/types";

// ปกติแต่ละหน่วยควรมีแบบทดสอบ "ก่อนเรียน"/"หลังเรียน" ได้อย่างละ 1 อันเท่านั้น
// (ระบบป้องกันการสร้างซ้ำไว้ที่ src/app/admin/tests/actions.ts แล้ว)
// แต่ฟังก์ชันนี้ใช้ .limit(1) แทน .maybeSingle() เพื่อไม่ให้แอปพังหาก
// มีข้อมูลซ้ำหลงเหลืออยู่ในฐานข้อมูลเก่าก่อนหน้าการแก้ไขนี้
export async function getUnitTest(
  unitId: number,
  testType: "pre" | "post"
): Promise<Test | null> {
  const db = supabaseAdmin();
  const { data } = await db
    .from("tests")
    .select("*")
    .eq("unit_id", unitId)
    .eq("test_type", testType)
    .order("id", { ascending: true })
    .limit(1)
    .returns<Test[]>();
  return data && data.length > 0 ? data[0] : null;
}

export async function unitHasTest(unitId: number, testType: "pre" | "post"): Promise<boolean> {
  const db = supabaseAdmin();
  const { data } = await db
    .from("tests")
    .select("id")
    .eq("unit_id", unitId)
    .eq("test_type", testType)
    .limit(1);
  return !!data && data.length > 0;
}
