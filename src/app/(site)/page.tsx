import type { Metadata } from "next";
import { HomeSections } from "@/components/site/HomeSections";
import { JsonLd } from "@/components/site/JsonLd";
import { getSite } from "@/lib/content/repo";
import { siteUrl } from "@/lib/site-url";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const { content } = await getSite();
  const person = `${siteUrl}/#person`;
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Person", "@id": person, name: content.name, url: siteUrl, jobTitle: content.role,
              description: content.intro,
              ...(content.contact.links.length && { sameAs: content.contact.links.map((l) => l.url).filter((u) => u.startsWith("http")) }),
            },
            { "@type": "WebSite", url: siteUrl, name: content.name, publisher: { "@id": person } },
          ],
        }}
      />
      <HomeSections site={content} />
    </>
  );
}
