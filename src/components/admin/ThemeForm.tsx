"use client";

import { useState, useTransition } from "react";
import { saveThemeAction, type Result } from "@/app/admin/actions";
import { contrast, defaultTheme, surfaces, type Theme } from "@/lib/theme";
import { Choice } from "./fields";
import { Card } from "./ui";

const accents = [
  { key: "accentLight", label: "On the light theme", surface: surfaces.light },
  { key: "accentDark", label: "On the dark theme", surface: surfaces.dark },
] as const;

export function ThemeForm({ initial }: { initial: Theme }) {
  const [theme, setTheme] = useState(initial);
  const [result, setResult] = useState<Result | null>(null);
  const [pending, start] = useTransition();
  const set = <K extends keyof Theme>(key: K, value: Theme[K]) => setTheme((t) => ({ ...t, [key]: value }));

  return (
    <form className="a-stack" onSubmit={(e) => { e.preventDefault(); start(async () => setResult(await saveThemeAction(theme))); }}>
      <Card title="Link colour" hint="Needs at least 4.5:1 contrast so links stay readable.">
        <div className="a-pair">
          {accents.map(({ key, label, surface }) => {
            const ratio = contrast(theme[key], surface);
            return (
              <label key={key} className="a-field">{label}
                <span className="flex items-center gap-3 rounded-lg border border-line p-3" style={{ background: surface }}>
                  <input type="color" value={theme[key]} onChange={(e) => set(key, e.target.value)} style={{ width: "3rem", padding: 2 }} />
                  <span className="underline underline-offset-4" style={{ color: theme[key] }}>Sample link</span>
                </span>
                <small className={ratio < 4.5 ? "a-error" : undefined}>Contrast {ratio.toFixed(1)}:1</small>
              </label>
            );
          })}
        </div>
      </Card>
      <Card title="Type and colour mode">
        <Choice label="Heading typeface" value={theme.headingFont} onChange={(v) => set("headingFont", v)} options={[["sans", "Geist"], ["serif", "Serif"]]} />
        <Choice label="Default colour mode" value={theme.defaultMode} onChange={(v) => set("defaultMode", v)} options={[["system", "Match device"], ["light", "Light"], ["dark", "Dark"]]} />
      </Card>
      <div className="a-save">
        <div role="status">
          {result && <div className={`a-note mb-2 ${result.ok ? "a-ok" : "a-error"}`}>{result.message}{result.errors && <ul>{result.errors.map((e) => <li key={e}>{e}</li>)}</ul>}</div>}
        </div>
        <div className="a-save-bar">
          <button className="a-btn a-btn-primary" disabled={pending}>Apply</button>
          <button type="button" className="a-btn" onClick={() => setTheme(defaultTheme)}>Reset to default</button>
        </div>
      </div>
    </form>
  );
}
