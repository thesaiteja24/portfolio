import { IconArrowLeft, IconExternalLink } from "@tabler/icons-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectEditor } from "@/components/admin/ProjectEditor";
import { PageHeader, Status } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { getRecords, getSiteDoc } from "@/lib/content/repo";
import { publication, visibleSections } from "@/lib/content/schema";

export default async function EditProject({ params }: { params: Promise<{ slug: string }> }) {
  await requireAdmin();
  const { slug } = await params;
  const record = (await getSiteDoc()) && (await getRecords()).find((r) => r.slug === slug);
  if (!record) notFound();
  const hasPage = record.visible && record.published && visibleSections(record.published).length > 0;
  return (
    <>
      <Link href="/admin" className="mb-3 inline-flex items-center gap-1.5 text-muted hover:text-ink"><IconArrowLeft size={15} aria-hidden="true" />Case studies</Link>
      <PageHeader title={record.draft.title} description={<span className="flex flex-wrap items-center gap-2"><Status state={publication(record)} />/projects/{slug}</span>}>
        {hasPage && <a href={`/projects/${slug}`} target="_blank" className="a-btn"><IconExternalLink size={15} aria-hidden="true" />View page</a>}
      </PageHeader>
      <ProjectEditor key={slug} slug={slug} initial={record.draft} published={Boolean(record.published)} />
    </>
  );
}
