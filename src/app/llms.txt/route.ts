import { buildKnowledge } from "@/lib/content/knowledge";
import { getCaseStudies, getSite } from "@/lib/content/repo";

export const revalidate = 300;

export async function GET() {
  const [{ content }, projects] = await Promise.all([getSite(), getCaseStudies()]);
  const body = [
    `# ${content.name}`,
    `> ${content.seo.description}`,
    ...buildKnowledge(content, projects).map((c) => `## ${c.title}\n[${c.url}](${c.url})\n\n${c.text}`),
  ].join("\n\n");
  return new Response(`${body}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
