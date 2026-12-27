import assert from "node:assert/strict";
import { test } from "node:test";
import { seedProjects } from "../src/lib/content/seed.ts";
import { mdxProblem, renderMdx } from "../src/lib/mdx.ts";

test("every starter case study is valid MDX", () => {
  for (const p of seedProjects) for (const s of p.draft.sections) assert.equal(mdxProblem(s.body), null, `${p.slug}/${s.id}`);
});

test("Markdown, tables and approved components are accepted", () => {
  const source = '## Title\n\n| a | b |\n| - | - |\n| 1 | 2 |\n\n<Callout title="Note">\n\nBody\n\n</Callout>\n\n<Figure src="/x.png" alt="x" />';
  assert.equal(mdxProblem(source), null);
  const Callout = () => null, Figure = () => null;
  const rendered = JSON.stringify(renderMdx(source, { Callout, Figure }), (_, v) => (typeof v === "function" ? v.name : v));
  for (const expected of ['"Callout"', '"Figure"', '"table"', '"title":"Note"']) assert.ok(rendered.includes(expected), expected);
});

test("code and HTML are refused", () => {
  for (const bad of [
    'import fs from "fs"',
    "{process.env.MONGODB_URI}",
    "<script>alert(1)</script>",
    '<iframe src="https://example.com" />',
    "<Callout title={process.exit()}>x</Callout>",
    "<Callout {...props}>x</Callout>",
    '<Figure src="javascript:alert(1)" />',
    "[x](javascript:alert(1))",
    "<constructor />",
  ]) assert.notEqual(mdxProblem(bad), null, bad);
});
