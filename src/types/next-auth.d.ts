import { Role } from "@/lib/types";

declare module "next-auth" {
  interface User {
    role?: Role;
    profileComplete?: boolean | null;
    firstName?: string | null;
    lastName?: string | null;
    studentCode?: string | null;
  }
  interface Session {
    user: User & {
      id: string;
      role: Role;
      profileComplete: boolean | null;
      firstName: string | null;
      lastName: string | null;
      studentCode: string | null;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    userId?: number;
    role?: Role;
    profileComplete?: boolean;
    firstName?: string | null;
    lastName?: string | null;
    studentCode?: string | null;
  }
}
