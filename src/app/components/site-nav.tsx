"use client";
import { useState } from "react";
import Link from "next/link";

export const publicLinks = [
  { href: "/about", label: "เกี่ยวกับ" },
  { href: "/guide", label: "คู่มือ" },
  { href: "/news", label: "ข่าวสาร" },
  { href: "/contact", label: "ติดต่อ" },
];
const links = publicLinks;

export default function SiteNav({ showLoginButton = false }: { showLoginButton?: boolean }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="hidden md:flex items-center gap-4 text-sm">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="hover:underline">
            {l.label}
          </Link>
        ))}
        {showLoginButton && (
          <Link href="/" className="btn-primary !py-1.5 !px-3 text-sm">
            เข้าสู่ระบบ
          </Link>
        )}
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
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2 text-sm hover:bg-black/5"
              >
                {l.label}
              </Link>
            ))}
            {showLoginButton && (
              <Link
                href="/"
                onClick={() => setOpen(false)}
                className="btn-primary text-center mt-1"
              >
                เข้าสู่ระบบ
              </Link>
            )}
          </div>
        </div>
      )}
    </>
  );
}
