import assert from "node:assert/strict";
import { test } from "node:test";
import { cellsNear, parseHex, trail, trailStyle } from "../src/lib/glyph-trail.ts";

const blue = parseHex("#3b6cf6")!, grey = parseHex("#c9cfdb")!;

test("a character goes blue, then grey, then out", () => {
  assert.equal(trailStyle(0, 1, blue, grey).colour, "rgb(59,108,246)");
  assert.equal(trailStyle(trail.greyFrom, 1, blue, grey).colour, "rgb(201,207,219)");
  assert.equal(trailStyle(1, 1, blue, grey).alpha, 0);
  const alphas = [0, 0.3, 0.5, 0.7, 0.9].map((age) => trailStyle(age, 1, blue, grey).alpha);
  assert.deepEqual(alphas, [...alphas].sort((a, b) => b - a));
});

test("only cells within reach light up, and never outside the grid", () => {
  const hits: [number, number][] = [];
  cellsNear(0, 0, 20, 10, (i, closeness) => hits.push([i, closeness]));
  assert.ok(hits.length > 0);
  for (const [i, closeness] of hits) assert.ok(i >= 0 && i < 200 && closeness > 0 && closeness <= 1);
  cellsNear(-500, -500, 20, 10, () => assert.fail("nothing is in reach"));
});

test("bad colours are ignored", () => assert.equal(parseHex("red"), null));
