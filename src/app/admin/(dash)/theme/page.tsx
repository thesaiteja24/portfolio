import { ThemeForm } from "@/components/admin/ThemeForm";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { getSite } from "@/lib/content/repo";

export default async function AppearancePage() {
  await requireAdmin();
  const { theme } = await getSite();
  return (
    <>
      <PageHeader title="Appearance" description="Applies as soon as you save. There is no draft for these settings." />
      <ThemeForm initial={theme} />
    </>
  );
}
