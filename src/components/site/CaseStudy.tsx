import Link from "next/link";
import { visibleSections, type Project } from "@/lib/content/schema";
import { CaseStudyBeam } from "./CaseStudyBeam";
import { CopyLink } from "./CopyLink";
import { FlowDiagram } from "./FlowDiagram";
import { Mdx } from "./Mdx";

const statusLabel = { shipped: "Shipped", "in-progress": "In progress", planned: "Planned" } as const;

export function CaseStudy({ project, next, base = "" }: { project: Project; next?: Project; base?: string }) {
  const sections = visibleSections(project);
  const facts = [
    ["Status", statusLabel[project.status]],
    ["Role", project.role],
    ["When", project.period],
    ["Built with", project.stack.join(", ")],
  ].filter(([, value]) => value);

  return (
    <article className="px-5 pb-24 pt-28 md:px-10">
      <CaseStudyBeam>
      <div className="pl-8 xl:pl-4">
      <p><Link className="link text-sm" href={base || "/"}>Home</Link></p>
      <h1 className="h1 mt-6">{project.title}</h1>
      <p className="lede mt-5 max-w-2xl">{project.summary}</p>
      <dl className="mt-10 grid gap-x-8 gap-y-5 border-y border-line py-6 sm:grid-cols-2 lg:grid-cols-4">
        {facts.map(([term, value]) => (
          <div key={term}><dt className="text-sm text-muted">{term}</dt><dd>{value}</dd></div>
        ))}
      </dl>
      {project.links.length > 0 && <p className="mt-5 flex flex-wrap gap-x-6">{project.links.map((l) => <a key={l.url} className="link" href={l.url}>{l.label}</a>)}</p>}

      <nav aria-label="On this page" className="mt-10 flex flex-wrap gap-2">
        {sections.map((s) => <a key={s.id} href={`#${s.id}`} className="pill py-1 hover:text-ink">{s.title}</a>)}
      </nav>
      <div className="group mt-10"><FlowDiagram flow={project.flow} planned={project.status === "planned"} /></div>
      <div className="mt-10">
          {sections.map((s) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="border-t border-line py-10 first:border-t-0 first:pt-0">
              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                <h2 id={`${s.id}-title`} className="h3-lg">{s.title}</h2>
                <CopyLink anchor={s.id} title={s.title} />
              </div>
              <Mdx source={s.body} />
              {s.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={s.image} alt={s.imageAlt} loading="lazy" className="mt-6 max-h-[32rem] rounded-lg border border-line" />
              )}
            </section>
          ))}
      </div>
      {next && (
        <p className="mt-10 border-t border-line pt-8">
          <span className="block text-sm text-muted">Next case study</span>
          <Link className="link h3-lg font-heading" href={`${base}/projects/${next.slug}`}>{next.title}</Link>
        </p>
      )}
      </div>
      </CaseStudyBeam>
    </article>
  );
}
