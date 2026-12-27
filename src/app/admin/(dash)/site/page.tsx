import Link from "next/link";
import { SiteEditor } from "@/components/admin/SiteEditor";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { getSite, getSiteDoc } from "@/lib/content/repo";

export default async function HomepagePage() {
  await requireAdmin();
  if (!(await getSiteDoc())) return <p><Link className="link" href="/admin">Import the starter content first.</Link></p>;
  const { content } = await getSite("draft");
  return (
    <>
      <PageHeader title="Homepage" description="Changes go live when you publish." />
      <SiteEditor initial={content} />
    </>
  );
}
