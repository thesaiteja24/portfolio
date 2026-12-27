import assert from "node:assert/strict";
import { randomBytes, scryptSync } from "node:crypto";
import { test } from "node:test";
import { buildKnowledge } from "../src/lib/content/knowledge.ts";
import { hasTodo, isSafeUrl, projectContentSchema, siteContentSchema } from "../src/lib/content/schema.ts";
import { seedProjects, seedSite } from "../src/lib/content/seed.ts";
import { verifyPassword } from "../src/lib/password.ts";
import { defaultTheme, themeCss, themeSchema } from "../src/lib/theme.ts";

test("seed content is valid and nothing unfinished is published", () => {
  siteContentSchema.parse(seedSite);
  for (const p of seedProjects) {
    projectContentSchema.parse(p.draft);
    projectContentSchema.parse(p.published);
    assert.equal(hasTodo(p.published), false, p.slug);
    assert.equal(p.published.sections.length, 0, `${p.slug} must not publish a case study from the seed`);
  }
});

test("knowledge mirrors what a visitor can read", () => {
  const projects = seedProjects.map((p) => ({ ...p.published, slug: p.slug, updatedAt: "" }));
  const ids = (site = seedSite, list = projects) => buildKnowledge(site, list).map((c) => c.id);
  // Summaries alone are not public: no case study page is published yet.
  assert.deepEqual(ids(), ["intro", "stack", "contact"]);
  const published = seedProjects.map((p) => ({ ...p.draft, slug: p.slug, updatedAt: "" }));
  assert.ok(ids(seedSite, published).includes("convolyst/problem"));
  const hidden = { ...seedSite, sections: seedSite.sections.map((s) => ({ ...s, visible: s.key !== "stack" })) };
  assert.ok(!ids(hidden).includes("stack"));
});

test("unsafe links are refused", () => {
  for (const bad of ["javascript:alert(1)", "//evil.example", "data:text/html,x"]) assert.equal(isSafeUrl(bad), false);
  for (const good of ["https://example.com", "mailto:a@example.com", "/resume.pdf"]) assert.equal(isSafeUrl(good), true);
});

test("theme rejects low contrast and CSS injection", () => {
  assert.ok(themeSchema.safeParse(defaultTheme).success);
  assert.ok(!themeSchema.safeParse({ ...defaultTheme, accentLight: "#ffee88" }).success);
  assert.ok(!themeCss({ ...defaultTheme, accentLight: "red}</style>" }).includes("</style>"));
});

test("password verification", async () => {
  const salt = randomBytes(16);
  const stored = `scrypt:${salt.toString("base64url")}:${scryptSync("correct horse", salt, 64).toString("base64url")}`;
  assert.equal(await verifyPassword("correct horse", stored), true);
  assert.equal(await verifyPassword("wrong", stored), false);
  assert.equal(await verifyPassword("x", "garbage"), false);
});
