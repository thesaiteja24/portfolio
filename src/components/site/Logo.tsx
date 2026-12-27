/*
 * Three rows on a 3 × 3 grid: a full-width bar on top, then a two-cell bar and a dot. "tilt" leans the
 * rows to the right and is the live mark; "straight" is kept for A/B testing.
 * Matching files for use outside the site are in public/brand.
 */
const marks = {
  tilt: ["M23 19H49", "M19 32H32M45 32h.01", "M15 45H28M41 45h.01"],
  straight: ["M19 19H45", "M19 32H32M45 32h.01", "M19 45H32M45 45h.01"],
};

export function Logo({ size = 30, variant = "tilt" }: { size?: number; variant?: keyof typeof marks }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="shrink-0" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round">
      <rect width="64" height="64" rx="15" fill="#2f5fe3" stroke="none" />
      {marks[variant].map((d, row) => <path key={d} d={d} opacity={1 - row * 0.25} />)}
    </svg>
  );
}
