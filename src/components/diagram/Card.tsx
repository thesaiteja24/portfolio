/* A service in a diagram: a box with an icon and a name. */
import type { Rect } from "../../lib/wire-routing.ts";
import { icons, tones } from "./config";
import type { CardData, Screen } from "./layout";

/** Without a tone, a logo keeps its own colour and a line icon uses the text colour. */
export function Card({ label, icon, tone, screen, x, y, w, h }: CardData & Rect & { screen: Screen }) {
  const mark = icons[icon];
  const color = tone && tones[tone];
  const cx = x + w / 2, cy = y + h / 2;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="6" fill="var(--node)" stroke="var(--wire)" />
      {"brand" in mark
        ? <path d={mark.brand.path} fill={color ?? mark.brand.color} transform={`translate(${cx - 11} ${cy - 24}) scale(0.92)`} />
        : <mark.line x={cx - 12} y={cy - 25} width={24} height={24} color={color ?? "var(--ink)"} stroke={1.5} aria-hidden="true" />}
      <text x={cx} y={cy + 21} textAnchor="middle" fontSize={screen === "tall" ? 14.5 : label.length > 14 ? 10.5 : 12} fill="var(--muted)">{label}</text>
    </g>
  );
}
