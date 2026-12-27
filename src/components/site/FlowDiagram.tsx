/** A project's data path, drawn from its content. Vertical so it reads on any width. */
export function FlowDiagram({ flow, planned = false }: { flow: { label: string; note: string }[]; planned?: boolean }) {
  if (!flow.length) return null;
  return (
    <ol aria-label="How the parts connect" className="font-mono text-sm">
      {flow.map((node, i) => (
        <li key={`${node.label}-${i}`} className="relative flex gap-3 pb-4 last:pb-0">
          {i < flow.length - 1 && <span aria-hidden="true" className={`absolute bottom-0 left-[5px] top-4 border-l ${planned ? "border-dashed border-muted/60" : "border-line"}`} />}
          <span aria-hidden="true" className={`mt-1.5 size-[11px] shrink-0 rounded-[2px] border ${planned ? "border-dashed border-muted" : "border-accent transition-colors duration-300 group-hover:bg-accent"}`} style={{ transitionDelay: `${i * 70}ms` }} />
          <span className="leading-snug">
            <span className="block text-ink">{node.label}</span>
            {node.note && <span className="meta block text-muted">{node.note}</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}
