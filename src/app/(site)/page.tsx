import type { Metadata } from "next";
import { HomeSections } from "@/components/sections";
import { JsonLd } from "@/components/shared/JsonLd";
import { site } from "@/content/site";
import { siteUrl } from "@/lib/site-url";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  const person = `${siteUrl}/#person`;
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Person", "@id": person, name: site.name, url: siteUrl, jobTitle: site.role,
              description: site.intro,
              ...(site.contact.links.length && { sameAs: site.contact.links.map((l) => l.url).filter((u) => u.startsWith("http")) }),
            },
            { "@type": "WebSite", url: siteUrl, name: site.name, publisher: { "@id": person } },
          ],
        }}
      />
      <HomeSections site={site} />
    </>
  );
}
