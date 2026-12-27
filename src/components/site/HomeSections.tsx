import type { SectionKey, SiteContent } from "@/lib/content/schema";
import { Contact } from "./sections/Contact";
import { Hero } from "./sections/Hero";
import { Stack } from "./sections/Stack";
import type { SectionProps } from "./sections/types";

const registry: Record<SectionKey, (props: SectionProps) => React.ReactNode> = { intro: Hero, stack: Stack, contact: Contact };

/** The homepage blocks, in the order and visibility the content sets. */
export function HomeSections({ site }: { site: SiteContent }) {
  return site.sections.map(({ key, visible }) => {
    const Section = registry[key];
    return visible ? <Section key={key} site={site} /> : null;
  });
}
