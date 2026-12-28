"use client";

import { useEffect, useRef } from "react";
import { useOnScreen } from "@/hooks/use-on-screen";
import { cellsNear, parseHex, trail, trailStyle, type Rgb } from "@/lib/glyph-trail";

const GLYPHS = "#$%&*+-=;:.,/\\|!?{}()<>018X@~";
const SHIMMER_MS = 100;
const { cellWidth, cellHeight, reach, life } = trail;
const glyph = () => GLYPHS[(Math.random() * GLYPHS.length) | 0];

/*
 * A field of faint characters that shimmers and lights up along the pointer's path.
 * Timed in milliseconds so it looks the same on any refresh rate; only changed cells redraw.
 */
function createField(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let cols = 0, rows = 0, width = 0, height = 0;
  let chars: string[] = [];
  let base = new Float32Array(0); // resting opacity of each cell
  let born = new Float64Array(0);
  let near = new Float32Array(0);
  let span = new Float32Array(0); // this cell's own lifetime
  const lit = new Set<number>();
  let ink = "";
  let hot: Rgb = [59, 108, 246], cold: Rgb = [141, 149, 165];
  let pointer: { x: number; y: number } | null = null;
  let last: { x: number; y: number; at: number } | null = null;
  let frame = 0, shimmered = 0, visible = false;

  const put = (i: number, colour: string, alpha: number) => {
    if (alpha <= 0) return;
    ctx.globalAlpha = Math.min(1, alpha);
    ctx.fillStyle = colour;
    ctx.fillText(chars[i], ((i % cols) + 0.5) * cellWidth, (((i / cols) | 0) + 0.5) * cellHeight);
  };

  const draw = (i: number, now = performance.now()) => {
    ctx.clearRect((i % cols) * cellWidth, ((i / cols) | 0) * cellHeight, cellWidth, cellHeight);
    const age = lit.has(i) ? (now - born[i]) / span[i] : 1;
    if (age >= 1) {
      lit.delete(i);
      put(i, ink, base[i]);
      return;
    }
    const style = trailStyle(age, near[i], hot, cold);
    put(i, ink, base[i] * (1 - style.fade));
    put(i, style.colour, style.alpha);
  };

  /** Reads theme colours from CSS, then redraws everything. */
  const paint = () => {
    const styles = getComputedStyle(canvas);
    ink = styles.getPropertyValue("--ink").trim();
    hot = parseHex(styles.getPropertyValue("--color-brand").trim()) ?? hot;
    cold = parseHex(styles.getPropertyValue("--trail-cold").trim()) ?? cold;
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < chars.length; i++) draw(i);
  };

  const build = () => {
    const rect = canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.font = `11px ${getComputedStyle(canvas).getPropertyValue("--font-code")}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    cols = Math.ceil(width / cellWidth);
    rows = Math.ceil(height / cellHeight);
    const count = cols * rows;
    chars = Array.from({ length: count }, glyph);
    born = new Float64Array(count);
    near = new Float32Array(count);
    span = new Float32Array(count);
    // Fade towards the edges in an ellipse, leave gaps, and keep quiet behind the text.
    base = Float32Array.from({ length: count }, (_, i) => {
      const dx = (((i % cols) + 0.5) * cellWidth - width / 2) / (width / 2);
      const dy = ((((i / cols) | 0) + 0.5) * cellHeight - height / 2) / (height / 2);
      const edge = Math.max(0, 1 - (dx * dx + dy * dy) * 0.8);
      const behindText = Math.min(1, 0.3 + Math.hypot(dx * 1.6, dy) * 0.9);
      return Math.random() < 0.22 ? 0 : edge * behindText * (0.08 + Math.random() * 0.16);
    });
    lit.clear();
    paint();
  };

  const loop = (now: number) => {
    frame = requestAnimationFrame(loop);
    // A few characters change now and then, so the field is never frozen.
    if (now - shimmered >= SHIMMER_MS) {
      shimmered = now;
      for (let n = 0; n < chars.length / 150; n++) {
        const i = (Math.random() * chars.length) | 0;
        chars[i] = glyph();
        draw(i);
      }
    }
    for (const i of lit) draw(i);
  };

  const stamp = (x: number, y: number, now: number) =>
    cellsNear(x, y, cols, rows, (i, closeness) => {
      const on = lit.has(i);
      if (!on && Math.random() < 0.3) chars[i] = glyph();
      // Neighbouring steps of one pass keep the closest hit; a later pass starts afresh.
      near[i] = on && now - born[i] < 200 ? Math.max(near[i], closeness) : closeness;
      span[i] = life * (0.85 + Math.random() * 0.15);
      born[i] = now;
      lit.add(i);
    });

  /* Join this position to the previous one, so a quick flick leaves an unbroken line. */
  const trace = () => {
    if (!pointer || !visible || still) return;
    const rect = canvas.getBoundingClientRect();
    const x = pointer.x - rect.left, y = pointer.y - rect.top, at = performance.now();
    const from = last && at - last.at < 120 ? last : { x, y };
    last = { x, y, at };
    if (x < -reach || y < -reach || x > width + reach || y > height + reach) return;
    const steps = Math.min(24, Math.max(1, Math.ceil(Math.hypot(x - from.x, y - from.y) / 14)));
    for (let n = 1; n <= steps; n++) stamp(from.x + ((x - from.x) * n) / steps, from.y + ((y - from.y) * n) / steps, at);
  };

  const move = (event: PointerEvent) => {
    pointer = { x: event.clientX, y: event.clientY };
    trace();
  };

  const setVisible = (next: boolean) => {
    visible = next;
    if (visible && !still && !frame) frame = requestAnimationFrame(loop);
    if (!visible) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  };

  const size = new ResizeObserver(build);
  size.observe(canvas);
  const theme = new MutationObserver(paint);
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  window.addEventListener("pointermove", move, { passive: true });
  // Scrolling moves the field under a still pointer, which draws a trail too.
  window.addEventListener("scroll", trace, { passive: true });
  document.fonts.ready.then(() => chars.length && build());

  const destroy = () => {
    setVisible(false);
    size.disconnect();
    theme.disconnect();
    window.removeEventListener("pointermove", move);
    window.removeEventListener("scroll", trace);
  };

  return { setVisible, destroy };
}

export function GlyphField() {
  const ref = useRef<HTMLCanvasElement>(null);
  const field = useRef<ReturnType<typeof createField> | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    field.current = createField(canvas, ctx);
    return () => field.current?.destroy();
  }, []);
  // Declared after the effect above, so the field exists when it first reports.
  useOnScreen(ref, (visible) => field.current?.setVisible(visible));

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}
