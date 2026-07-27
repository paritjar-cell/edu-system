"use client";
import { useState } from "react";
import Link from "next/link";
import type { Unit } from "@/lib/types";
import { editUnit } from "./actions";

export default function UnitRow({
  unit,
  counts,
  deleteUnit,
}: {
  unit: Unit;
  counts: { media: number; tests: number };
  deleteUnit: (formData: FormData) => Promise<void>;
}) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <tr className="border-b">
        <td colSpan={6} className="py-3">
          <form
            action={async (fd) => {
              await editUnit(fd);
              setEditing(false);
            }}
            className="grid md:grid-cols-12 gap-2 items-center"
          >
            <input type="hidden" name="id" value={unit.id} />
            <input name="title" defaultValue={unit.title} required className="input md:col-span-3" />
            <input
              name="description"
              defaultValue={unit.description ?? ""}
              required
              className="input md:col-span-5"
            />
            <input
              name="sort_order"
              type="number"
              defaultValue={unit.sort_order}
              className="input md:col-span-1"
            />
            <button className="btn-primary md:col-span-1">บันทึก</button>
            <button type="button" onClick={() => setEditing(false)} className="btn-outline md:col-span-1">
              ยกเลิก
            </button>
          </form>
        </td>
      </tr>
    );
  }

  return (
    <tr className="border-b last:border-0">
      <td className="py-2 pr-4">{unit.sort_order}</td>
      <td className="py-2 pr-4 font-medium">{unit.title}</td>
      <td className="py-2 pr-4 text-black/60">{unit.description}</td>
      <td className="py-2 pr-4">
        <span className="badge-info">{counts.media}</span>
      </td>
      <td className="py-2 pr-4">
        <span className="badge-warning">{counts.tests}</span>
      </td>
      <td className="py-2 pr-4">
        <div className="flex gap-1 flex-wrap">
          <Link href={`/admin/media?unit_id=${unit.id}`} className="btn-outline !py-1 !px-2 text-xs">
            สื่อ
          </Link>
          <Link href={`/admin/tests?unit_id=${unit.id}`} className="btn-outline !py-1 !px-2 text-xs">
            ข้อสอบ
          </Link>
          <button onClick={() => setEditing(true)} className="btn-outline !py-1 !px-2 text-xs">
            แก้ไข
          </button>
          <form
            action={deleteUnit}
            onSubmit={(e) => {
              if (!confirm("ลบ?")) e.preventDefault();
            }}
          >
            <input type="hidden" name="id" value={unit.id} />
            <button className="btn-danger !py-1 !px-2 text-xs">ลบ</button>
          </form>
        </div>
      </td>
    </tr>
  );
}
