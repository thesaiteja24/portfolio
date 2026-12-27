import { ActionLink } from "../ActionLink";
import { GlyphField } from "../GlyphField";
import { Rule } from "../Rule";
import { Selected } from "../Selected";
import type { SectionProps } from "./types";

/* The closing call: a large centred headline with one word selected, over a field of characters that answers the pointer. */
export function Contact({ site }: SectionProps) {
  const { contact } = site;
  const words = contact.heading.split(/\s+/);
  const last = words.pop() ?? "";
  const actions = [
    ...contact.links.map((l) => ({ href: l.url, label: l.label })),
    ...(contact.email ? [{ href: `mailto:${contact.email}`, label: contact.email }] : []),
  ];
  return (
    <section id="contact" aria-labelledby="contact-title" className="relative">
      <Rule />
      <GlyphField />
      <div className="relative flex flex-col items-center px-5 py-24 text-center md:py-32">
        <h2 id="contact-title" className="h-cta max-w-3xl">
          {words.length > 0 && <span className="serif">{words.join(" ")} </span>}
          <Selected tag="200 OK">{last}</Selected>.
        </h2>
        <p className="mt-10 max-w-md leading-relaxed text-muted">{contact.message}</p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          {actions.map((a, i) => (
            <ActionLink key={a.href} variant={i ? "secondary" : "primary"} href={a.href} rel="me noopener" className="[overflow-wrap:anywhere]">
              {a.label}
            </ActionLink>
          ))}
        </div>
        {!actions.length && <p className="mt-6 text-sm text-faint">Contact details are being added.</p>}
      </div>
    </section>
  );
}
