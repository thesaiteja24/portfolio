/* An app that calls the system: icon and name with no box, side by side or stacked. */
import type { Rect } from "../../lib/wire-routing.ts";
import { icons } from "./config";
import type { CardData, Screen } from "./layout";

export function DeviceCard({ label, icon, screen, x, y, w, h }: CardData & Rect & { screen: Screen }) {
  const mark = icons[icon];
  const stacked = screen === "tall";
  const cx = x + w / 2, cy = y + h / 2;
  const size = stacked ? 18 : 16;
  return (
    <g>
      {"line" in mark && <mark.line x={stacked ? cx - 9 : x + 4} y={stacked ? cy - 22 : cy - 8} width={size} height={size} color="var(--ink)" stroke={1.7} aria-hidden="true" />}
      <text x={stacked ? cx : x + 28} y={stacked ? cy + 15 : cy + 5} textAnchor={stacked ? "middle" : "start"} fontSize={stacked ? 15 : 14} fontWeight="500" fill="var(--ink)">{label}</text>
    </g>
  );
}
