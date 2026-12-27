/*
 * The maths behind the character field, kept apart from the canvas so it can be tested.
 * Every lit character has its own clock: blue, then grey, then gone.
 */
export const trail = {
  cellWidth: 11,
  cellHeight: 16,
  /** Radius lit around the pointer, in px. */
  reach: 44,
  /** The longest one character stays lit, in ms. */
  life: 1000,
  /** Share of that life it stays fully blue. */
  blueUntil: 0.2,
  /** Grey from this share on, fading all the while. */
  greyFrom: 0.55,
};

export type Rgb = [number, number, number];

export const parseHex = (hex: string): Rgb | null =>
  /^#[0-9a-f]{6}$/i.test(hex) ? [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)] : null;

/** Colour and strength of a lit character. `age` runs from 0 (just touched) to 1 (gone). */
export function trailStyle(age: number, closeness: number, hot: Rgb, cold: Rgb) {
  const cooled = Math.min(1, Math.max(0, (age - trail.blueUntil) / (trail.greyFrom - trail.blueUntil)));
  // Holds while blue, then eases out.
  const fade = age < trail.blueUntil ? 1 : Math.max(0, 1 - (age - trail.blueUntil) / (1 - trail.blueUntil)) ** 1.3;
  const colour = `rgb(${hot.map((c, k) => Math.round(c + (cold[k] - c) * cooled)).join(",")})`;
  return { colour, fade, alpha: (0.3 + closeness * 0.7) * fade };
}

/** Calls `visit` for every grid cell within reach of a point, with how close it is (0 to 1). */
export function cellsNear(x: number, y: number, cols: number, rows: number, visit: (index: number, closeness: number) => void) {
  const { cellWidth: w, cellHeight: h, reach } = trail;
  const lastRow = Math.min(rows - 1, Math.floor((y + reach) / h));
  const lastCol = Math.min(cols - 1, Math.floor((x + reach) / w));
  for (let row = Math.max(0, Math.floor((y - reach) / h)); row <= lastRow; row++) {
    for (let col = Math.max(0, Math.floor((x - reach) / w)); col <= lastCol; col++) {
      const closeness = 1 - Math.hypot((col + 0.5) * w - x, (row + 0.5) * h - y) / reach;
      if (closeness > 0) visit(row * cols + col, closeness);
    }
  }
}
