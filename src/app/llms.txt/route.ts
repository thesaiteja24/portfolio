import { site } from "@/content/site";
import { siteUrl } from "@/lib/site-url";

export const dynamic = "force-static";

/** What a visitor can read, as plain text, for tools that summarise the site. */
export function GET() {
  const home = `${siteUrl}/`;
  const text = {
    intro: { title: `${site.name}, ${site.role}`, body: site.intro },
    stack: { title: site.stack.heading, body: site.stack.note },
    contact: {
      title: site.contact.heading,
      body: [site.contact.message, ...site.contact.links.map((l) => `${l.label}: ${l.url}`), ...(site.contact.email ? [`Email: ${site.contact.email}`] : [])].join("\n"),
    },
  };
  const blocks = site.sections.filter((s) => s.visible).map(({ key }) => `## ${text[key].title}\n[${home}](${home})\n\n${text[key].body}`);
  return new Response(`${[`# ${site.name}`, `> ${site.seo.description}`, ...blocks].join("\n\n")}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
