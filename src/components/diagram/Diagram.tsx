/*
 * Draws a diagram from its data, once for wide screens and once for phones. Rendered on the
 * server, so the routing and drawing code never reaches the browser. Its dot grid fills the
 * whole block, including behind any children placed above the drawing.
 */
import { DOT } from "../../lib/wire-routing.ts";
import { cn } from "@/lib/utils";
import { Card } from "./Card";
import { DeviceCard } from "./DeviceCard";
import { GroupFrame, GroupTag } from "./Group";
import { layoutDiagram, type DiagramData, type Screen } from "./layout";
import { PauseOffscreen } from "./PauseOffscreen";
import { Lights, Wires } from "./Wire";

/** How far the dots run past the drawing; the block clips them. */
const BLEED = 2000;

function Drawing({ data, screen, className }: { data: DiagramData; screen: Screen; className: string }) {
  const { rects, groups, wires, view } = layoutDiagram(data, screen);
  const id = `${data.id}-${screen}`;
  const [x, y, width, height] = view;
  return (
    <svg viewBox={view.join(" ")} role="img" aria-label={data.summary} className={`net mx-auto h-auto w-full overflow-visible ${className}`}>
      <defs>
        {/* The grid that cards and wires sit on. */}
        <pattern id={`dots-${id}`} x={-DOT / 2} y={-DOT / 2} width={DOT} height={DOT} patternUnits="userSpaceOnUse">
          <circle cx={DOT / 2} cy={DOT / 2} r="1" fill="var(--dot)" />
        </pattern>
      </defs>
      <rect x={x - BLEED} y={y - BLEED} width={width + 2 * BLEED} height={height + 2 * BLEED} fill={`url(#dots-${id})`} />
      {groups.map((g) => <GroupFrame key={g.label} {...g} />)}
      <Wires wires={wires} />
      <Lights wires={wires} />
      {groups.map((g) => <GroupTag key={g.label} {...g} screen={screen} />)}
      {Object.entries(data.cards).map(([key, card]) =>
        card.device ? <DeviceCard key={key} {...card} {...rects[key]} screen={screen} /> : <Card key={key} {...card} {...rects[key]} screen={screen} />,
      )}
    </svg>
  );
}

export function Diagram({ data, className, children }: { data: DiagramData; className?: string; children?: React.ReactNode }) {
  return (
    <div className={cn("net relative isolate overflow-hidden", className)}>
      {children && <div className="relative z-10">{children}</div>}
      <PauseOffscreen>
        <Drawing data={data} screen="wide" className="hidden max-w-[62rem] lg:block" />
        <Drawing data={data} screen="tall" className="max-w-[440px] max-sm:-mx-4 max-sm:w-[calc(100%+2rem)] lg:hidden" />
      </PauseOffscreen>
    </div>
  );
}
