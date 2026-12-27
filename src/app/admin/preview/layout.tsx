import Link from "next/link";
import { Chrome } from "@/components/site/Chrome";
import { requireAdmin } from "@/lib/auth";
import { getSite } from "@/lib/content/repo";

export default async function PreviewLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const { content } = await getSite("draft");
  return (
    <>
      <p className="fixed bottom-3 left-1/2 z-30 w-max max-w-[calc(100%-2rem)] -translate-x-1/2 rounded-full bg-accent px-4 py-2 text-center text-sm text-paper shadow-lg">Draft preview, visible only to you. <Link className="underline" href="/admin">Back to admin</Link></p>
      <Chrome site={content}>{children}</Chrome>
    </>
  );
}
