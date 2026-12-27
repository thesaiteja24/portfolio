import { HomeSections } from "@/components/site/HomeSections";
import { requireAdmin } from "@/lib/auth";
import { getSite } from "@/lib/content/repo";

export default async function Preview() {
  await requireAdmin();
  const { content } = await getSite("draft");
  return <HomeSections site={content} />;
}
