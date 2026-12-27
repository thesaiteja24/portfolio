import { IconArrowDown, IconArrowUp, IconEye, IconEyeOff, IconPencil } from "@tabler/icons-react";
import Link from "next/link";
import { initializeAction, moveProjectAction, setVisibilityAction } from "@/app/admin/actions";
import { CreateProject } from "@/components/admin/CreateProject";
import { PageHeader, Status } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { getRecords, getSiteDoc } from "@/lib/content/repo";
import { publication, visibleSections } from "@/lib/content/schema";

export default async function CaseStudies() {
  await requireAdmin();
  if (!(await getSiteDoc())) {
    return (
      <>
        <PageHeader title="Set up your content" description="The database is connected and empty. Importing adds the starter content and never overwrites anything already saved." />
        <form action={initializeAction}><button className="a-btn a-btn-primary">Import starter content</button></form>
      </>
    );
  }
  const records = await getRecords();
  const live = records.filter((r) => r.visible && r.published && visibleSections(r.published).length).length;
  return (
    <>
      <PageHeader title="Case studies" description={`${records.length} projects, ${live} with a public page. A page appears only once its case study is published.`} />
      <div className="a-stack">
        <ul className="a-card" aria-label="Projects">
          {records.map((r, i) => {
            const title = r.draft.title;
            return (
              <li key={r.slug} className="a-row">
                <div className="a-row-main">
                  <p className="flex flex-wrap items-center gap-2">
                    <Link href={`/admin/projects/${r.slug}`} className="font-semibold hover:text-accent">{title}</Link>
                    <Status state={publication(r)} />
                    {!r.visible && <span className="a-badge">Hidden</span>}
                  </p>
                  <p className="mt-0.5 line-clamp-1 text-muted">{r.draft.summary}</p>
                </div>
                <div className="a-row-actions">
                  <form action={moveProjectAction.bind(null, r.slug, -1)}><button className="a-btn a-btn-ghost a-btn-icon" disabled={i === 0} aria-label={`Move ${title} up`}><IconArrowUp size={16} aria-hidden="true" /></button></form>
                  <form action={moveProjectAction.bind(null, r.slug, 1)}><button className="a-btn a-btn-ghost a-btn-icon" disabled={i === records.length - 1} aria-label={`Move ${title} down`}><IconArrowDown size={16} aria-hidden="true" /></button></form>
                  <form action={setVisibilityAction.bind(null, r.slug, !r.visible)}>
                    <button className="a-btn a-btn-ghost a-btn-icon" aria-label={`${r.visible ? "Hide" : "Show"} ${title}`} title={r.visible ? "Hide from the public site" : "Show on the public site"}>
                      {r.visible ? <IconEye size={16} aria-hidden="true" /> : <IconEyeOff size={16} aria-hidden="true" />}
                    </button>
                  </form>
                  <Link href={`/admin/projects/${r.slug}`} className="a-btn"><IconPencil size={15} aria-hidden="true" />Edit</Link>
                </div>
              </li>
            );
          })}
          {!records.length && <li className="a-row text-muted">No projects yet. Add one below.</li>}
        </ul>
        <CreateProject />
      </div>
    </>
  );
}
