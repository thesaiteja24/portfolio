/*
 * Draws one layout as SVG. Rendered on the server, so the diagram adds no JavaScript.
 * The dashed frame marks what runs in containers. Light sweeps the level wires (and any
 * marked `line`); small dots ride the other ones that turn.
 */
import { brands } from "./brands";
import { COLORS, H, LOOP, PLAIN, W, type Hop, type Layout } from "./layouts";

const HOP = 1.2, GAP = 0.6;

/** A spot of light that crosses one wire during its turn in the loop. */
function Travel({ hop, children }: { hop: Hop; children: React.ReactNode }) {
  const from = (hop.step * GAP) / LOOP;
  const to = Math.min((hop.step * GAP + HOP) / LOOP, 0.999);
  return (
    <g className="net-light" opacity="0">
      {children}
      <animateMotion dur={`${LOOP}s`} repeatCount="indefinite" path={hop.d} calcMode="linear" keyPoints="0;0;1;1" keyTimes={`0;${from};${to};1`} />
      <animate attributeName="opacity" dur={`${LOOP}s`} repeatCount="indefinite" calcMode="discrete" values="0;1;0" keyTimes={`0;${from};${to}`} />
    </g>
  );
}

export function Diagram({ layout, label, className }: { layout: Layout; label: string; className: string }) {
  const { id, frame: [fx, fy, fw, fh] } = layout;
  const isLine = (h: Hop) => h.line || !h.d.includes("V");
  const lines = layout.hops.filter(isLine);
  const dots = layout.hops.filter((h) => !isLine(h));
  return (
    <svg viewBox={layout.viewBox} role="img" aria-label={label} className={`net mx-auto h-auto w-full ${className}`}>
      <defs>
        {COLORS.map((c, i) => (
          <radialGradient key={c} id={`glow-${i}-${id}`}>
            <stop offset="0" stopColor={c} />
            <stop offset="0.45" stopColor={c} stopOpacity="0.75" />
            <stop offset="1" stopColor={c} stopOpacity="0" />
          </radialGradient>
        ))}
        {/* One mask per wire, so a light never spills onto a neighbouring one. */}
        {lines.map((h, i) => (
          <mask key={h.d} id={`line-${id}-${i}`} maskUnits="userSpaceOnUse" x="-20" y="0" width="1000" height="620">
            <path d={h.d} fill="none" stroke="#fff" strokeWidth="2" />
          </mask>
        ))}
      </defs>

      <rect x={fx} y={fy} width={fw} height={fh} rx="10" fill="none" stroke="var(--wire)" strokeDasharray="4 5" />
      {layout.hops.map((h) => <path key={h.d} d={h.d} fill="none" stroke="var(--wire)" strokeWidth="1" />)}

      {lines.map((h, i) => (
        <g key={h.d} mask={`url(#line-${id}-${i})`}>
          <Travel hop={h}>
            <circle r="34" fill={`url(#glow-${COLORS.indexOf(h.color ?? PLAIN)}-${id})`} />
          </Travel>
        </g>
      ))}
      {dots.map((h) => (
        <Travel key={h.d} hop={h}>
          <circle r="5.5" fill={h.color ?? PLAIN} opacity="0.25" />
          <circle r="2.5" fill={h.color ?? PLAIN} />
        </Travel>
      ))}

      {/* Sits on the frame, so it needs the page colour behind it. */}
      <g transform={`translate(${fx + 14} ${fy - 11})`}>
        <rect width="78" height="22" rx="4" fill="var(--node)" stroke="var(--wire)" />
        <path d={brands.docker.path} fill={brands.docker.color} transform="translate(7 3) scale(0.66)" />
        <text x="29" y="15" fontSize="12" fill="var(--ink)">Docker</text>
      </g>

      {layout.clients.map(({ label: text, icon: Icon, x, y, stacked }) => (
        <g key={text}>
          <Icon x={stacked ? x - 9 : x} y={stacked ? y - 18 : y - 8} width={stacked ? 18 : 16} height={stacked ? 18 : 16} color="var(--ink)" stroke={1.7} aria-hidden="true" />
          <text x={stacked ? x : x + 24} y={stacked ? y + 19 : y + 5} textAnchor={stacked ? "middle" : "start"} fontSize="14" fontWeight="500" fill="var(--ink)">{text}</text>
        </g>
      ))}

      {layout.services.map(({ label: text, x, y, icon: Icon, brand, tint }) => (
        <g key={text}>
          <rect x={x - W / 2} y={y - H / 2} width={W} height={H} rx="6" fill="var(--node)" stroke="var(--wire)" />
          {brand && <path d={brands[brand].path} fill={tint ?? brands[brand].color} transform={`translate(${x - 11} ${y - 24}) scale(0.92)`} />}
          {Icon && <Icon x={x - 12} y={y - 25} width={24} height={24} color={tint ?? "var(--ink)"} stroke={1.5} aria-hidden="true" />}
          <text x={x} y={y + 21} textAnchor="middle" fontSize="12" fill="var(--muted)">{text}</text>
        </g>
      ))}
    </svg>
  );
}
