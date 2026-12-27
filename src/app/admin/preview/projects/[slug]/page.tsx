import { notFound } from "next/navigation";
import { CaseStudy } from "@/components/site/CaseStudy";
import { requireAdmin } from "@/lib/auth";
import { getRecords } from "@/lib/content/repo";

export default async function PreviewProject({ params }: { params: Promise<{ slug: string }> }) {
  await requireAdmin();
  const { slug } = await params;
  // Includes hidden projects, so they can be checked before being shown.
  const record = (await getRecords()).find((r) => r.slug === slug);
  if (!record) notFound();
  return <CaseStudy project={{ ...record.draft, slug, updatedAt: record.updatedAt }} base="/admin/preview" />;
}
