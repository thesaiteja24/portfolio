/* A dashed frame around cards that belong together, with a name tag on its top edge. */
import type { Rect } from "../../lib/wire-routing.ts";
import { icons, type IconName } from "./config";
import type { Screen } from "./layout";

export function GroupFrame({ x, y, w, h }: Rect) {
  return <rect x={x} y={y} width={w} height={h} rx="10" fill="none" stroke="var(--wire)" strokeDasharray="4 5" />;
}

/** Sits on the frame and above the wires, so it needs the page colour behind it. */
export function GroupTag({ x, y, label, icon, screen }: Rect & { label: string; icon: IconName; screen: Screen }) {
  const mark = icons[icon];
  return (
    <g transform={`translate(${x + 14} ${y - 11})`}>
      <rect width={screen === "tall" ? 34 + label.length * 9 : 32 + label.length * 7.5} height="22" rx="4" fill="var(--node)" stroke="var(--wire)" />
      {"brand" in mark && <path d={mark.brand.path} fill={mark.brand.color} transform="translate(7 3) scale(0.66)" />}
      <text x="29" y={screen === "tall" ? 16 : 15} fontSize={screen === "tall" ? 14.5 : 12} fill="var(--ink)">{label}</text>
    </g>
  );
}
