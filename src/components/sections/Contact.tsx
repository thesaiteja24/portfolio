import { IconMail } from "@tabler/icons-react";
import { Button } from "../shared/Button";
import { ProfileLinks } from "../shared/ProfileLinks";
import { Section } from "../shared/Section";
import { GlyphField } from "../effects/GlyphField";
import { Selected } from "../shared/Selected";
import type { SectionProps } from "./types";

/* The closing call: a large centred headline with one word selected, over a field of characters that answers the pointer. */
export function Contact({ site }: SectionProps) {
  const { contact } = site;
  const words = contact.heading.split(/\s+/);
  const last = words.pop() ?? "";
  return (
    <Section id="contact" backdrop={<GlyphField />} bodyClassName="relative flex flex-col items-center px-5 py-24 text-center md:py-32">
      <h2 id="contact-title" className="h-cta max-w-3xl">
        {words.length > 0 && <span className="serif">{words.join(" ")} </span>}
        <Selected tag="200 OK">{last}</Selected>.
      </h2>
      <p className="mt-10 max-w-md leading-relaxed text-muted">{contact.message}</p>
      {/* Email is the main way in; the profiles sit beside it as icons, and wrap together when there is no room. */}
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        {contact.email && (
          <Button variant="primary" href={`mailto:${contact.email}`} className="gap-2 [overflow-wrap:anywhere]">
            <IconMail size={16} stroke={1.8} aria-hidden="true" />
            {contact.email}
          </Button>
        )}
        <div className="flex gap-3">
          <ProfileLinks profiles={contact.links} />
        </div>
      </div>
      {!contact.email && !contact.links.length && <p className="mt-6 text-sm text-faint">Contact details are being added.</p>}
    </Section>
  );
}
