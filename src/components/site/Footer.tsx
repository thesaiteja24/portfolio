import type { SiteContent } from "@/lib/content/schema";
import { Rule } from "./Rule";

export function Footer({ site }: { site: SiteContent }) {
  return (
    <footer className="relative text-sm text-muted">
      <Rule />
      <div className="flex flex-wrap justify-between gap-3 px-5 py-8 md:px-10">
        <span>{site.name}, {site.role.toLowerCase()}.</span>
        <a className="link" href="#main">Back to top</a>
      </div>
    </footer>
  );
}
