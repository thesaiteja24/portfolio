"use client";

import { useState, useTransition } from "react";
import { deleteProjectAction, saveProjectAction, unpublishProjectAction } from "@/app/admin/actions";
import type { ProjectContent } from "@/lib/content/schema";
import { Choice, Field, ListEditor, SaveBar } from "./fields";
import { Card } from "./ui";

export function ProjectEditor({ slug, initial, published }: { slug: string; initial: ProjectContent; published: boolean }) {
  const [p, setP] = useState(initial);
  const [stack, setStack] = useState(initial.stack.join(", "));
  const [busy, start] = useTransition();
  const set = <K extends keyof ProjectContent>(key: K, value: ProjectContent[K]) => setP((current) => ({ ...current, [key]: value }));

  return (
    <div className="a-stack">
      <Card title="Details">
        <Field label="Title" value={p.title} onChange={(v) => set("title", v)} />
        <Field label="Summary" area rows={2} hint={`${p.summary.length} of 280 characters`} value={p.summary} onChange={(v) => set("summary", v)} />
        <Choice label="Status" value={p.status} onChange={(v) => set("status", v)} options={[["shipped", "Shipped"], ["in-progress", "In progress"], ["planned", "Planned"]]} />
        <div className="a-pair">
          <Field label="Your role" value={p.role} onChange={(v) => set("role", v)} />
          <Field label="When" value={p.period} onChange={(v) => set("period", v)} />
        </div>
        <Field label="Built with" hint="Separate with commas" value={stack} onChange={(v) => { setStack(v); set("stack", v.split(",").map((s) => s.trim()).filter(Boolean)); }} />
      </Card>

      <ListEditor title="Case study sections" hint="The page goes public once at least one visible section is published." noun="section" max={12} items={p.sections} onChange={(v) => set("sections", v)}
        create={() => ({ id: `section-${Date.now().toString(36)}`, title: "New section", body: "", image: "", imageAlt: "", visible: true })}
        summary={(s) => `${s.title}${s.visible ? "" : " (hidden)"}${s.body.includes("[TODO") ? " · needs your input" : ""}`}>
        {(s, update) => (
          <>
            <div className="a-pair">
              <Field label="Heading" value={s.title} onChange={(v) => update({ ...s, title: v })} />
              <Field label="Link anchor" hint="Changing it breaks copied links." value={s.id} onChange={(v) => update({ ...s, id: v })} />
            </div>
            <Field label="Text (MDX)" area rows={10} hint={'Markdown with tables, plus <Callout title="…">text</Callout> and <Figure src="/x.png" alt="…" caption="…" />. No scripts or HTML.'} value={s.body} onChange={(v) => update({ ...s, body: v })} />
            <Field label="Image address (optional)" value={s.image} onChange={(v) => update({ ...s, image: v })} />
            {s.image && <Field label="Image description" value={s.imageAlt} onChange={(v) => update({ ...s, imageAlt: v })} />}
            <label className="a-check"><input type="checkbox" checked={s.visible} onChange={(e) => update({ ...s, visible: e.target.checked })} />Show this section</label>
          </>
        )}
      </ListEditor>

      <ListEditor title="Diagram steps" hint="Drawn above the case study." noun="step" max={6} items={p.flow} onChange={(v) => set("flow", v)} create={() => ({ label: "", note: "" })} summary={(n) => n.label}>
        {(n, update) => (
          <div className="a-pair">
            <Field label="Name" value={n.label} onChange={(v) => update({ ...n, label: v })} />
            <Field label="Note" value={n.note} onChange={(v) => update({ ...n, note: v })} />
          </div>
        )}
      </ListEditor>

      <ListEditor title="Links" noun="link" max={8} items={p.links} onChange={(v) => set("links", v)} create={() => ({ label: "", url: "https://" })} summary={(l) => l.label}>
        {(l, update) => (
          <div className="a-pair">
            <Field label="Label" value={l.label} onChange={(v) => update({ ...l, label: v })} />
            <Field label="Address" value={l.url} onChange={(v) => update({ ...l, url: v })} />
          </div>
        )}
      </ListEditor>

      <SaveBar value={p} onSave={(v, publish) => saveProjectAction(slug, v, publish)} previewHref={`/admin/preview/projects/${slug}`}>
        {published && <button type="button" className="a-btn" disabled={busy} onClick={() => confirm("Remove this project from the public site? The draft is kept.") && start(() => unpublishProjectAction(slug))}>Unpublish</button>}
        <button type="button" className="a-btn a-btn-danger" disabled={busy} onClick={() => confirm("Delete this project and its draft permanently?") && start(() => deleteProjectAction(slug))}>Delete</button>
      </SaveBar>
    </div>
  );
}
