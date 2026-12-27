"use client";

import { IconArrowDown, IconArrowUp, IconChevronRight, IconPlus, IconTrash } from "@tabler/icons-react";
import { useEffect, useId, useMemo, useRef, useState, useTransition } from "react";
import type { Result } from "@/app/admin/actions";
import { Card } from "./ui";

export function Field({ label, value, onChange, hint, area, rows, ...props }: {
  label: string; value: string; onChange: (v: string) => void; hint?: string; area?: boolean; rows?: number; type?: string; maxLength?: number;
}) {
  const id = useId();
  const described = hint ? `${id}-hint` : undefined;
  return (
    <div className="a-field">
      <label htmlFor={id}>{label}</label>
      {area
        ? <textarea id={id} aria-describedby={described} value={value} rows={rows} onChange={(e) => onChange(e.target.value)} />
        : <input id={id} aria-describedby={described} value={value} onChange={(e) => onChange(e.target.value)} {...props} />}
      {hint && <small id={described}>{hint}</small>}
    </div>
  );
}

/** A small set of choices shown side by side. */
export function Choice<T extends string>({ label, value, onChange, options }: {
  label: string; value: T; onChange: (v: T) => void; options: readonly (readonly [T, string])[];
}) {
  const name = useId();
  return (
    <fieldset className="a-field">
      <legend className="mb-1.5">{label}</legend>
      <div className="a-seg">
        {options.map(([v, text]) => (
          <label key={v}><input type="radio" name={name} value={v} checked={v === value} onChange={() => onChange(v)} /><span>{text}</span></label>
        ))}
      </div>
    </fieldset>
  );
}

export function move<T>(list: T[], from: number, by: number) {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(from + by, 0, item);
  return next;
}

/** Up and down buttons for reordering with the pointer or keyboard. */
export function MoveButtons({ name, index, count, onMove }: { name: string; index: number; count: number; onMove: (by: number) => void }) {
  return (
    <>
      <button type="button" className="a-btn a-btn-ghost a-btn-icon" disabled={index === 0} aria-label={`Move ${name} up`} onClick={() => onMove(-1)}><IconArrowUp size={16} aria-hidden="true" /></button>
      <button type="button" className="a-btn a-btn-ghost a-btn-icon" disabled={index === count - 1} aria-label={`Move ${name} down`} onClick={() => onMove(1)}><IconArrowDown size={16} aria-hidden="true" /></button>
    </>
  );
}

/** A card holding an ordered list of collapsible items that can be added, removed and reordered. */
export function ListEditor<T>({ title, hint, noun, items, onChange, create, max, summary, children }: {
  title: string; hint?: string; noun: string; items: T[]; onChange: (v: T[]) => void; create: () => T; max: number;
  summary: (item: T) => string; children: (item: T, set: (v: T) => void) => React.ReactNode;
}) {
  // Stable keys so focus and open state follow an item when it moves.
  const nextKey = useRef(items.length);
  const [keys, setKeys] = useState(() => items.map((_, i) => i));
  const [open, setOpen] = useState<ReadonlySet<number>>(() => new Set());
  const add = () => {
    const key = nextKey.current++;
    setKeys([...keys, key]);
    setOpen(new Set(open).add(key));
    onChange([...items, create()]);
  };
  return (
    <Card title={title} hint={hint} action={<button type="button" className="a-btn" disabled={items.length >= max} onClick={add}><IconPlus size={16} aria-hidden="true" />Add {noun}</button>}>
      {!items.length && <p className="text-muted">Nothing here yet.</p>}
      {items.map((item, i) => (
        <details key={keys[i]} className="a-item" open={open.has(keys[i])} onToggle={(e) => {
          const now = e.currentTarget.open;
          setOpen((set) => { if (set.has(keys[i]) === now) return set; const next = new Set(set); if (now) next.add(keys[i]); else next.delete(keys[i]); return next; });
        }}>
          <summary>
            <IconChevronRight size={16} aria-hidden="true" />
            <span>{summary(item) || `Untitled ${noun}`}</span>
            <MoveButtons name={`${noun} ${i + 1}`} index={i} count={items.length} onMove={(by) => { setKeys(move(keys, i, by)); onChange(move(items, i, by)); }} />
            <button type="button" className="a-btn a-btn-ghost a-btn-icon a-btn-danger" aria-label={`Remove ${noun} ${i + 1}`} onClick={() => { setKeys(keys.filter((_, j) => j !== i)); onChange(items.filter((_, j) => j !== i)); }}><IconTrash size={16} aria-hidden="true" /></button>
          </summary>
          <div className="a-item-body">{children(item, (v) => onChange(items.map((x, j) => (j === i ? v : x))))}</div>
        </details>
      ))}
    </Card>
  );
}

/** Save draft and publish, with validation feedback and an unsaved-changes guard. */
export function SaveBar<T>({ value, onSave, previewHref, children }: {
  value: T; onSave: (value: T, publish: boolean) => Promise<Result>; previewHref: string; children?: React.ReactNode;
}) {
  const current = useMemo(() => JSON.stringify(value), [value]);
  const [saved, setSaved] = useState(current);
  const [result, setResult] = useState<Result | null>(null);
  const [pending, start] = useTransition();
  const dirty = current !== saved;

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const save = (publish: boolean) => start(async () => {
    const snapshot = current;
    try {
      const response = await onSave(value, publish);
      setResult(response);
      if (response.ok) setSaved(snapshot);
    } catch {
      setResult({ ok: false, message: "Could not reach the server. Your edits are still here; try again." });
    }
  });

  return (
    <div className="a-save">
      <div role="status">
        {result && (
          <div className={`a-note mb-2 max-h-40 overflow-auto ${result.ok ? "a-ok" : "a-error"}`}>
            <p>{result.message}</p>
            {result.errors && <ul className="list-disc pl-5">{result.errors.map((e) => <li key={e}>{e}</li>)}</ul>}
          </div>
        )}
      </div>
      <div className="a-save-bar">
        <button type="button" className="a-btn a-btn-primary" disabled={pending} onClick={() => save(true)}>Publish</button>
        <button type="button" className="a-btn" disabled={pending} onClick={() => save(false)}>Save draft</button>
        <a className="a-btn a-btn-ghost" href={previewHref} target="_blank">Preview saved draft</a>
        <span className="text-muted">{pending ? "Saving…" : dirty ? "Unsaved changes" : ""}</span>
        <span className="ml-auto flex gap-2">{children}</span>
      </div>
    </div>
  );
}
