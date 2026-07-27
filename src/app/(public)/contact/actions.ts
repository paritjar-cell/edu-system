"use server";
import { supabaseAdmin } from "@/lib/supabase";
import { redirect } from "next/navigation";

export async function submitContact(formData: FormData) {
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const subject = String(formData.get("subject") || "").trim();
  const message = String(formData.get("message") || "").trim();

  if (!name || !email || !message) {
    redirect("/contact?err=required");
  }
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!emailOk) {
    redirect("/contact?err=email");
  }

  const db = supabaseAdmin();
  await db.from("contact_messages").insert({
    name,
    email,
    subject: subject || null,
    message,
  });

  redirect("/contact?ok=1");
}
