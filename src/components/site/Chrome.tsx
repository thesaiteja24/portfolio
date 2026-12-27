import type { SiteContent } from "@/lib/content/schema";
import { Footer } from "./Footer";
import { Header } from "./header/Header";

/** Navbar, framed column and footer around every public page. */
export function Chrome({ site, children }: { site: SiteContent; children: React.ReactNode }) {
  // The hero is the top of the page, so it needs no link of its own.
  const items = site.sections.filter((s) => s.visible && s.key !== "intro").map((s) => ({ key: s.key, label: s.navLabel }));
  return (
    <>
      <Header name={site.name} items={items} profile={site.contact.links[0]} />
      <div className="overflow-x-clip">
        <div className="frame">
          <main id="main" tabIndex={-1} className="relative">{children}</main>
          <Footer site={site} />
        </div>
      </div>
    </>
  );
}
