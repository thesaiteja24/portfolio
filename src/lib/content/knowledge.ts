/**
 * Public content as plain-text chunks with source URLs. Used by /llms.txt now and
 * intended as the only context source for the Part 2 voice agent. It mirrors what a
 * visitor can actually read: homepage blocks that are switched on, and projects whose
 * case study page is published. Drafts and hidden content never appear.
 */
import { siteUrl } from "../site-url.ts";
import { visibleSections, type Project, type SiteContent } from "./schema.ts";

export type KnowledgeChunk = { id: string; title: string; url: string; text: string };

export function buildKnowledge(site: SiteContent, projects: Project[]): KnowledgeChunk[] {
  const chunks: KnowledgeChunk[] = [];
  const home = `${siteUrl}/`;
  for (const { key, visible } of site.sections) {
    if (!visible) continue;
    if (key === "intro") chunks.push({ id: key, title: `${site.name}, ${site.role}`, url: home, text: site.intro });
    if (key === "stack") chunks.push({ id: key, title: site.stack.heading, url: home, text: site.stack.note });
    if (key === "contact") {
      const ways = [...site.contact.links.map((l) => `${l.label}: ${l.url}`), ...(site.contact.email ? [`Email: ${site.contact.email}`] : [])];
      chunks.push({ id: key, title: site.contact.heading, url: home, text: [site.contact.message, ...ways].join("\n") });
    }
  }
  for (const p of projects) {
    const sections = visibleSections(p);
    if (!sections.length) continue;
    const url = `${siteUrl}/projects/${p.slug}`;
    const status = p.status === "planned" ? "Planned, not built yet." : p.status === "in-progress" ? "In progress." : "Shipped.";
    chunks.push({ id: p.slug, title: p.title, url, text: `${status} ${p.summary}` });
    for (const s of sections) chunks.push({ id: `${p.slug}/${s.id}`, title: `${p.title}: ${s.title}`, url: `${url}#${s.id}`, text: s.body });
  }
  return chunks;
}
