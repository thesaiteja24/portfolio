import { Chrome } from "@/components/site/Chrome";
import { getSite } from "@/lib/content/repo";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { content } = await getSite();
  return <Chrome site={content}>{children}</Chrome>;
}
