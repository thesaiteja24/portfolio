import { IconRouteAltLeft } from "@tabler/icons-react";
import { NetworkFlow } from "../network/NetworkFlow";
import { Rule } from "../Rule";
import type { SectionProps } from "./types";

export function Stack({ site }: SectionProps) {
  return (
    <section id="stack" aria-labelledby="stack-title" className="relative">
      <Rule />
      <div className="dots px-5 pb-4 pt-8 md:px-8 md:pb-8">
        <h2 id="stack-title" className="flex items-center gap-2 text-lg font-medium tracking-tight">
          <IconRouteAltLeft size={18} stroke={1.8} aria-hidden="true" />
          {site.stack.heading}
        </h2>
        {site.stack.note && <p className="mt-2 text-muted">{site.stack.note}</p>}
        <div className="py-12 lg:py-14">
          <NetworkFlow />
        </div>
      </div>
    </section>
  );
}
