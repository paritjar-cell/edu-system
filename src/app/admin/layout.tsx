import { requireAdmin } from "@/lib/guards";
import AdminSidebar from "./admin-sidebar";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();

  return (
    <div className="flex-1 flex flex-col md:flex-row">
      <AdminSidebar email={session.user.email ?? ""} />
      <main className="flex-1 min-w-0">{children}</main>
    </div>
  );
}
