import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseStudy } from "@/components/site/CaseStudy";
import { JsonLd } from "@/components/site/JsonLd";
import { getCaseStudies, getSite } from "@/lib/content/repo";
import { siteUrl } from "@/lib/site-url";

type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getCaseStudies()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const project = (await getCaseStudies()).find((p) => p.slug === slug);
  if (!project) return {};
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/projects/${slug}` },
    openGraph: { type: "article", title: project.title, description: project.summary, url: `/projects/${slug}`, images: "/opengraph-image" },
  };
}

export default async function ProjectPage({ params }: Params) {
  const { slug } = await params;
  const studies = await getCaseStudies();
  const index = studies.findIndex((p) => p.slug === slug);
  const project = studies[index];
  if (!project) notFound();
  const { content } = await getSite();
  const next = studies.length > 1 ? studies[(index + 1) % studies.length] : undefined;
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "CreativeWork", name: project.title, description: project.summary, url: `${siteUrl}/projects/${slug}`,
              author: { "@type": "Person", "@id": `${siteUrl}/#person`, name: content.name }, keywords: project.stack.join(", "), dateModified: project.updatedAt },
            { "@type": "BreadcrumbList", itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
              { "@type": "ListItem", position: 2, name: project.title, item: `${siteUrl}/projects/${slug}` },
            ] },
          ],
        }}
      />
      <CaseStudy project={project} next={next} />
    </>
  );
}
