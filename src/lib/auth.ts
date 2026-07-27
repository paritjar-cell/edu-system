import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { supabaseAdmin } from "@/lib/supabase";
import type { DbUser } from "@/lib/types";

export const { handlers, signIn, signOut, auth } = NextAuth({
  session: { strategy: "jwt" },
  pages: { signIn: "/" },
  providers: [
    // เข้าสู่ระบบแอดมิน ด้วยอีเมล/รหัสผ่าน (bcrypt) — เทียบเท่า login.php เดิม
    Credentials({
      id: "admin-credentials",
      name: "Admin",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = credentials?.email as string | undefined;
        const password = credentials?.password as string | undefined;
        if (!email || !password) return null;

        const db = supabaseAdmin();
        const { data: user } = await db
          .from("users")
          .select("*")
          .eq("email", email)
          .eq("role", "admin")
          .maybeSingle<DbUser>();

        if (!user || !user.password) return null;
        const ok = await bcrypt.compare(password, user.password);
        if (!ok) return null;

        return {
          id: String(user.id),
          email: user.email,
          role: "admin",
        };
      },
    }),
    // เข้าสู่ระบบนักเรียน ด้วย Google OAuth — เทียบเท่า google-login.php / google-callback.php เดิม
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider !== "google") return true; // admin credentials already verified

      const db = supabaseAdmin();
      const email = user.email!;
      const googleId = account.providerAccountId;

      const { data: existing } = await db
        .from("users")
        .select("*")
        .eq("google_id", googleId)
        .maybeSingle<DbUser>();

      if (!existing) {
        await db.from("users").insert({
          email,
          google_id: googleId,
          role: "student",
          profile_complete: false,
        });
      }
      return true;
    },
    async jwt({ token, user, account, trigger }) {
      // ครั้งแรกหลัง login: ผูก role / db id เข้ากับ token
      if (user) {
        if (account?.provider === "google") {
          const db = supabaseAdmin();
          const { data: dbUser } = await db
            .from("users")
            .select("*")
            .eq("google_id", account.providerAccountId)
            .maybeSingle<DbUser>();
          if (dbUser) {
            token.userId = dbUser.id;
            token.role = "student";
            token.profileComplete = dbUser.profile_complete;
            token.firstName = dbUser.first_name;
            token.lastName = dbUser.last_name;
            token.studentCode = dbUser.student_code;
          }
        } else {
          token.userId = Number(user.id);
          token.role = "admin";
        }
      }
      // รีเฟรชสถานะ profile_complete เมื่อมีการอัปเดต session (หลังกรอกโปรไฟล์)
      if (trigger === "update" && token.role === "student") {
        const db = supabaseAdmin();
        const { data: dbUser } = await db
          .from("users")
          .select("*")
          .eq("id", token.userId as number)
          .maybeSingle<DbUser>();
        if (dbUser) {
          token.profileComplete = dbUser.profile_complete;
          token.firstName = dbUser.first_name;
          token.lastName = dbUser.last_name;
          token.studentCode = dbUser.student_code;
        }
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = String(token.userId ?? "");
      session.user.role = token.role as "admin" | "student";
      session.user.profileComplete = token.profileComplete as boolean;
      session.user.firstName = token.firstName as string | null;
      session.user.lastName = token.lastName as string | null;
      session.user.studentCode = token.studentCode as string | null;
      return session;
    },
  },
});
