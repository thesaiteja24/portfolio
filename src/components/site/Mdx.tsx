import { mdxProblem, renderMdx } from "@/lib/mdx";

function Callout({ title, children }: { title?: string; children?: React.ReactNode }) {
  return (
    <aside className="callout">
      {title && <p className="font-semibold">{title}</p>}
      {children}
    </aside>
  );
}

function Figure({ src, alt = "", caption }: { src?: string; alt?: string; caption?: string }) {
  return (
    <figure>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} loading="lazy" />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

const components = { Callout, Figure };

/** Renders case study text on the server. Text that cannot be read shows as written. */
export function Mdx({ source }: { source: string }) {
  return (
    <div className="prose-body">
      {mdxProblem(source) ? <p className="whitespace-pre-wrap">{source}</p> : renderMdx(source, components)}
    </div>
  );
}
