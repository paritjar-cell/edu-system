"use client";
import { useState } from "react";
import type { NewsItem } from "@/lib/types";
import { editNews, deleteNews } from "./actions";
import { formatDate } from "@/lib/utils";
import ConfirmDeleteForm from "@/app/components/confirm-delete-form";

export default function NewsRow({ item }: { item: NewsItem }) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <div className="card p-4">
        <form
          action={async (fd) => {
            await editNews(fd);
            setEditing(false);
          }}
          className="space-y-3"
        >
          <input type="hidden" name="id" value={item.id} />
          <input name="title" defaultValue={item.title} required className="input" placeholder="หัวข้อข่าว*" />
          <textarea name="content" defaultValue={item.content} required rows={4} className="input" placeholder="เนื้อหา*" />
          <input name="cover_image" defaultValue={item.cover_image ?? ""} className="input" placeholder="URL รูปปก" />
          <div className="grid md:grid-cols-2 gap-2">
            <input type="date" name="start_date" defaultValue={item.start_date} required className="input" />
            <input type="date" name="end_date" defaultValue={item.end_date ?? ""} className="input" />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="is_published" defaultChecked={item.is_published} />
            เผยแพร่
          </label>
          <div className="flex gap-2">
            <button className="btn-primary">บันทึก</button>
            <button type="button" onClick={() => setEditing(false)} className="btn-outline">
              ยกเลิก
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="card p-4 flex justify-between gap-4 flex-wrap">
      <div>
        <div className="text-xs text-black/50 mb-1">
          {formatDate(item.start_date)}
          {item.end_date ? ` – ${formatDate(item.end_date)}` : ""}
          {!item.is_published && <span className="badge-secondary ml-2">แบบร่าง</span>}
        </div>
        <h4 className="font-semibold">{item.title}</h4>
        <p className="text-sm text-black/60 line-clamp-2">{item.content}</p>
      </div>
      <div className="flex gap-2 items-start">
        <button onClick={() => setEditing(true)} className="btn-outline !py-1 !px-2 text-xs">
          แก้ไข
        </button>
        <ConfirmDeleteForm action={deleteNews} hidden={{ id: item.id }} />
      </div>
    </div>
  );
}
