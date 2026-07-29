"use client";
import { useState } from "react";
import Link from "next/link";
import { publicLinks } from "@/app/components/site-nav";
import { doLogout } from "@/lib/logout-action";

const appLinks = [
  { href: "/student/dashboard", label: "หน้าหลัก" },
  { href: "/student/results", label: "ผลการเรียน" },
];

export default function StudentNav({ email }: { email: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="hidden md:flex items-center gap-4 text-sm">
        {appLinks.map((l) => (
          <Link key={l.href} href={l.href} className="hover:underline">
            {l.label}
          </Link>
        ))}
        <span className="text-black/20">|</span>
        {publicLinks.map((l) => (
          <Link key={l.href} href={l.href} className="hover:underline text-black/60">
            {l.label}
          </Link>
        ))}
        <span className="text-black/40">{email}</span>
        <form action={doLogout}>
          <button className="btn-outline !py-1.5 !px-3 text-sm">ออกจากระบบ</button>
        </form>
      </div>

      <button
        type="button"
        aria-label="เปิดเมนู"
        onClick={() => setOpen((v) => !v)}
        className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg hover:bg-black/5"
      >
        {open ? (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
          </svg>
        ) : (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 6h18M3 12h18M3 18h18" strokeLinecap="round" />
          </svg>
        )}
      </button>

      {open && (
        <div className="md:hidden absolute top-full left-0 right-0 bg-white border-b border-black/5 shadow-lg z-20">
          <div className="flex flex-col p-3 gap-1">
            {appLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2 text-sm hover:bg-black/5 font-medium"
              >
                {l.label}
              </Link>
            ))}
            <hr className="my-1 border-black/5" />
            {publicLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2 text-sm hover:bg-black/5 text-black/60"
              >
                {l.label}
              </Link>
            ))}
            <hr className="my-1 border-black/5" />
            <div className="px-3 py-1 text-xs text-black/40">{email}</div>
            <form action={doLogout}>
              <button className="btn-outline w-full mt-1">ออกจากระบบ</button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
