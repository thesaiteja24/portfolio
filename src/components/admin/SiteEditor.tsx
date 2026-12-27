"use client";

import { useState } from "react";
import { saveSiteAction } from "@/app/admin/actions";
import type { SiteContent } from "@/lib/content/schema";
import { Field, ListEditor, MoveButtons, SaveBar, move } from "./fields";
import { Card } from "./ui";

const sectionNames = { intro: "Hero", stack: "Stack diagram", contact: "Contact" } as const;

export function SiteEditor({ initial }: { initial: SiteContent }) {
  const [s, setS] = useState(initial);
  const set = <K extends keyof SiteContent>(key: K, value: SiteContent[K]) => setS((current) => ({ ...current, [key]: value }));
  const stack = (patch: Partial<SiteContent["stack"]>) => set("stack", { ...s.stack, ...patch });
  const contact = (patch: Partial<SiteContent["contact"]>) => set("contact", { ...s.contact, ...patch });

  return (
    <div className="a-stack">
      <Card title="Page layout" hint="The order of the homepage blocks and which ones show.">
        <ul className="-m-5">
          {s.sections.map((section, i) => {
            const update = (patch: Partial<typeof section>) => set("sections", s.sections.map((x, j) => (j === i ? { ...x, ...patch } : x)));
            const name = sectionNames[section.key];
            return (
              <li key={section.key} className="a-row">
                <label className="a-check a-row-main"><input type="checkbox" checked={section.visible} onChange={(e) => update({ visible: e.target.checked })} />{name}</label>
                {section.key !== "intro" && <input aria-label={`${name} navigation label`} title="Label in the navbar" className="a-input max-w-40" value={section.navLabel} onChange={(e) => update({ navLabel: e.target.value })} />}
                <div className="a-row-actions"><MoveButtons name={name} index={i} count={s.sections.length} onMove={(by) => set("sections", move(s.sections, i, by))} /></div>
              </li>
            );
          })}
        </ul>
      </Card>

      <Card title="Hero">
        <div className="a-pair">
          <Field label="Name" value={s.name} onChange={(v) => set("name", v)} />
          <Field label="Role" value={s.role} onChange={(v) => set("role", v)} />
        </div>
        <Field label="Now line" hint="Above the headline. Leave empty to hide." value={s.status} onChange={(v) => set("status", v)} />
        <div className="a-pair">
          <Field label="Headline" value={s.headline} onChange={(v) => set("headline", v)} />
          <Field label="Second line" value={s.headlineAccent} onChange={(v) => set("headlineAccent", v)} />
        </div>
        <div className="a-pair">
          <Field label="Boxed word" hint={s.highlight && !s.headline.includes(s.highlight) ? "Not in the headline, so no box shows." : "A word from the headline. Leave empty for no box."} value={s.highlight} onChange={(v) => set("highlight", v)} />
          <Field label="Label under the box" value={s.highlightTag} onChange={(v) => set("highlightTag", v)} />
        </div>
        <Field label="Introduction" area rows={4} value={s.intro} onChange={(v) => set("intro", v)} />
        <Field label="Focus line" hint="Beside the hero buttons and on the social preview image." value={s.tagline} onChange={(v) => set("tagline", v)} />
      </Card>

      <Card title="Stack diagram" hint="The text above the diagram.">
        <Field label="Heading" value={s.stack.heading} onChange={(v) => stack({ heading: v })} />
        <Field label="Note" value={s.stack.note} onChange={(v) => stack({ note: v })} />
      </Card>

      <Card title="Contact">
        <Field label="Heading" hint="The last word gets the selection box." value={s.contact.heading} onChange={(v) => contact({ heading: v })} />
        <Field label="Message" area rows={3} value={s.contact.message} onChange={(v) => contact({ message: v })} />
        <Field label="Public email" type="email" hint="Shown to everyone. Leave empty to hide." value={s.contact.email} onChange={(v) => contact({ email: v.trim() })} />
      </Card>

      <ListEditor title="Contact links" hint="The first one also appears in the navbar." noun="link" max={8} items={s.contact.links} onChange={(v) => contact({ links: v })} create={() => ({ label: "", url: "https://" })} summary={(l) => l.label}>
        {(l, update) => (
          <div className="a-pair">
            <Field label="Label" value={l.label} onChange={(v) => update({ ...l, label: v })} />
            <Field label="Address" value={l.url} onChange={(v) => update({ ...l, url: v })} />
          </div>
        )}
      </ListEditor>

      <Card title="Search and social previews">
        <Field label="Page title" hint={`${s.seo.title.length} of 70 characters`} value={s.seo.title} onChange={(v) => set("seo", { ...s.seo, title: v })} />
        <Field label="Description" hint={`${s.seo.description.length} of 170 characters`} area rows={3} value={s.seo.description} onChange={(v) => set("seo", { ...s.seo, description: v })} />
      </Card>

      <SaveBar value={s} onSave={saveSiteAction} previewHref="/admin/preview" />
    </div>
  );
}
