import { Header } from "@/components/header/Header";
import { BackToTop } from "@/components/shared/BackToTop";
import { Rule } from "@/components/shared/Rule";
import { site } from "@/content/site";

// The hero is the top of the page, so it needs no link of its own.
const items = site.sections.filter((s) => s.visible && s.key !== "intro").map((s) => ({ key: s.key, label: s.navLabel }));

/** Navbar, framed column and back-to-top arrow around the page. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header name={site.name} items={items} profiles={site.contact.links} />
      <div className="overflow-x-clip">
        <div className="frame">
          <main id="main" tabIndex={-1} className="relative">{children}</main>
          {/* Closes the last section, with a little room under it. */}
          <div className="relative h-12">
            <Rule />
          </div>
        </div>
      </div>
      <BackToTop />
    </>
  );
}
