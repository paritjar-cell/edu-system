"use client";
import { useState } from "react";
import type { Unit } from "@/lib/types";
import { addMedia } from "./actions";

export default function MediaForm({ units, unitId }: { units: Unit[]; unitId: number }) {
  const [mediaType, setMediaType] = useState("youtube");

  return (
    <form action={addMedia} encType="multipart/form-data" className="space-y-3">
      <div className="grid md:grid-cols-12 gap-2">
        <select name="unit_id" required defaultValue={unitId || ""} className="input md:col-span-3">
          <option value="">-- เลือกหน่วย --</option>
          {units.map((u) => (
            <option key={u.id} value={u.id}>
              {u.title}
            </option>
          ))}
        </select>
        <input name="title" required placeholder="ชื่อสื่อ*" className="input md:col-span-3" />
        <select
          name="media_type"
          value={mediaType}
          onChange={(e) => setMediaType(e.target.value)}
          className="input md:col-span-2"
        >
          <option value="youtube">YouTube</option>
          <option value="link">ลิงก์ภายนอก</option>
          <option value="file">อัปโหลดไฟล์ (PDF/DOCX)</option>
        </select>
        <input
          name="media_url"
          placeholder="URL/YouTube Link"
          className="input md:col-span-3"
          disabled={mediaType === "file"}
        />
        <input name="sort_order" type="number" defaultValue={0} className="input md:col-span-1" />
      </div>

      {mediaType === "file" && (
        <div>
          <label className="block text-sm font-medium mb-1">เลือกไฟล์:</label>
          <input type="file" name="file_upload" accept=".pdf,.docx,.doc" className="input" />
          <small className="text-black/40">รองรับไฟล์ PDF, DOCX</small>
        </div>
      )}

      <div className="flex gap-2">
        <textarea name="description" placeholder="คำอธิบาย (ไม่บังคับ)" className="input flex-1" />
        <button className="btn-primary shrink-0">เพิ่มสื่อ</button>
      </div>
      <small className="text-black/40">* กรอกชื่อสื่อ และ URL หรืออัปโหลดไฟล์</small>
    </form>
  );
}
