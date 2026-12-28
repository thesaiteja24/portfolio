import { Diagram } from "../diagram/Diagram";
import { Section } from "../shared/Section";
import type { SectionProps } from "./types";
import { IconRouteAltLeft } from "@tabler/icons-react";

export function Stack({ site }: SectionProps) {
  return (
    <Section id="stack">
      <Diagram data={site.stack.diagram} className="px-5 pb-16 pt-8 md:px-8 md:pb-[5.5rem]">
        <h2 id="stack-title" className="flex items-center gap-2 text-lg font-medium tracking-tight">
          <IconRouteAltLeft size={18} stroke={1.8} aria-hidden="true" />
          {site.stack.heading}
        </h2>
        {site.stack.note && <p className="mt-2 text-muted">{site.stack.note}</p>}
        <div className="h-12 lg:h-14" />
      </Diagram>
    </Section>
  );
}
