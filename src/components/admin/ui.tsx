/* Layout pieces shared by the admin screens. */
export function PageHeader({ title, description, children }: { title: string; description?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <header className="a-head">
      <div>
        <h1 className="a-title">{title}</h1>
        {description && <p className="a-sub">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </header>
  );
}

export function Card({ title, hint, action, children }: { title: string; hint?: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="a-card">
      <div className="a-card-head">
        <div>
          <h2>{title}</h2>
          {hint && <p>{hint}</p>}
        </div>
        {action}
      </div>
      <div className="a-card-body">{children}</div>
    </section>
  );
}

export type Publication = "live" | "changes" | "draft" | "nopage";

export function Status({ state }: { state: Publication }) {
  const label = { live: "Published", changes: "Unpublished changes", draft: "Not published", nopage: "No page yet" }[state];
  return <span className={`a-badge ${state === "draft" || state === "nopage" ? "" : `a-badge-${state}`}`}>{label}</span>;
}
