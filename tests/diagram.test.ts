import assert from "node:assert/strict";
import { test } from "node:test";
import { layoutDiagram, type Screen } from "../src/components/diagram/layout.ts";
import { site } from "../src/content/site.ts";
import { FRAME_CLEARANCE, type Rect } from "../src/lib/wire-routing.ts";

const overlaps = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
/** A wire segment as a thin rectangle. */
const segments = (points: [number, number][]) =>
  points.slice(1).map(([x, y], i) => {
    const [px, py] = points[i];
    assert.ok(x === px || y === py, "wires run only across or down");
    return { x: Math.min(x, px) - 0.5, y: Math.min(y, py) - 0.5, w: Math.abs(x - px) + 1, h: Math.abs(y - py) + 1 };
  });

for (const screen of ["wide", "tall"] as Screen[]) {
  const { rects, groups, wires } = layoutDiagram(site.stack.diagram, screen);

  test(`${screen}: cards keep their distance`, () => {
    const all = Object.entries(rects);
    for (const [i, [a, ra]] of all.entries())
      for (const [b, rb] of all.slice(i + 1)) assert.ok(!overlaps({ x: ra.x - 6, y: ra.y - 6, w: ra.w + 12, h: ra.h + 12 }, rb), `${a} and ${b} are too close`);
  });

  test(`${screen}: wires never cross a card they do not connect`, () => {
    for (const w of wires)
      for (const [id, rect] of Object.entries(rects))
        if (id !== w.from && id !== w.to) assert.ok(!segments(w.points).some((s) => overlaps(s, rect)), `${w.from} → ${w.to} crosses ${id}`);
  });

  test(`${screen}: unrelated wires never run on top of each other`, () => {
    for (const [i, a] of wires.entries())
      for (const b of wires.slice(i + 1)) {
        if (a.from === b.from || a.to === b.to) continue;
        for (const s of segments(a.points))
          for (const t of segments(b.points)) {
            const x = Math.min(s.x + s.w, t.x + t.w) - Math.max(s.x, t.x), y = Math.min(s.y + s.h, t.y + t.h) - Math.max(s.y, t.y);
            assert.ok(!(x > 0 && y > 0 && Math.max(x, y) > 2), `${a.from} → ${a.to} overlaps ${b.from} → ${b.to}`);
          }
      }
  });

  test(`${screen}: group frames hold only their members`, () => {
    for (const g of groups)
      for (const [id, rect] of Object.entries(rects)) assert.equal(overlaps(g, rect), (g.members as string[]).includes(id), `${id} and the ${g.label} frame`);
  });

  test(`${screen}: wires stay out of groups they do not connect to`, () => {
    for (const g of groups)
      for (const w of wires) {
        const members = g.members as string[];
        if (!members.includes(w.from) && !members.includes(w.to)) assert.ok(!segments(w.points).some((s) => overlaps(s, g)), `${w.from} → ${w.to} runs through ${g.label}`);
      }
  });

  test(`${screen}: wires do not run alongside a group's frame`, () => {
    for (const g of groups) {
      const edges = [{ x: g.x, y: g.y, w: g.w, h: 0, flat: true }, { x: g.x, y: g.y + g.h, w: g.w, h: 0, flat: true }, { x: g.x, y: g.y, w: 0, h: g.h, flat: false }, { x: g.x + g.w, y: g.y, w: 0, h: g.h, flat: false }];
      for (const w of wires)
        for (const s of segments(w.points))
          for (const e of edges)
            if (e.flat === s.w > s.h) assert.ok(!overlaps(s, { x: e.x - (e.flat ? 0 : FRAME_CLEARANCE - 1), y: e.y - (e.flat ? FRAME_CLEARANCE - 1 : 0), w: e.w + (e.flat ? 0 : 2 * FRAME_CLEARANCE - 2), h: e.h + (e.flat ? 2 * FRAME_CLEARANCE - 2 : 0) }), `${w.from} → ${w.to} hugs ${g.label}`);
    }
  });

  test(`${screen}: splits keep clear of the cards`, () => {
    for (const w of wires)
      for (const [x, y] of w.points.slice(1, -1))
        for (const [id, r] of Object.entries(rects)) assert.ok(Math.max(r.x - x, x - r.x - r.w, r.y - y, y - r.y - r.h) >= 16, `${w.from} → ${w.to} bends against ${id}`);
  });
}
