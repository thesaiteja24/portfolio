import { Sidebar } from "@/components/admin/Sidebar";
import { requireAdmin } from "@/lib/auth";

export default async function DashLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="a-shell">
      <Sidebar />
      <main className="a-main"><div className="a-column">{children}</div></main>
    </div>
  );
}
