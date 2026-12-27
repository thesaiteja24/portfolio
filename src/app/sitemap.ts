import type { MetadataRoute } from "next";
import { getCaseStudies } from "@/lib/content/repo";
import { siteUrl } from "@/lib/site-url";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getCaseStudies();
  return [
    { url: `${siteUrl}/` },
    ...projects.map((p) => ({ url: `${siteUrl}/projects/${p.slug}`, lastModified: p.updatedAt })),
  ];
}
