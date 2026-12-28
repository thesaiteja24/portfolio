/*
 * Runs after `next build`. Next's static pages carry inline scripts, and a per-request nonce
 * would stop them being static. So each built page gets a policy naming the exact scripts it
 * holds, by hash. The browser enforces it together with the header in next.config.ts, which
 * means an inline script that was not in the build does not run.
 */
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "..", ".next", "server", "app");
const anchor = '<meta charSet="utf-8"/>';

const pages = readdirSync(root, { recursive: true }).filter((file) => file.endsWith(".html"));
if (!pages.includes("index.html")) throw new Error(`No built home page in ${root}`);

for (const page of pages) {
  const path = join(root, page);
  const html = readFileSync(path, "utf8");
  if (html.includes('http-equiv="Content-Security-Policy"')) continue;
  const hashes = new Set();
  for (const [, attributes, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    // Outside files are covered by 'self', and JSON blocks never run.
    if (/\ssrc=|type="application\/(ld\+)?json"/.test(attributes)) continue;
    hashes.add(`'sha256-${createHash("sha256").update(body).digest("base64")}'`);
  }
  if (!hashes.size) continue;
  // The policy only covers what comes after it, so it goes first in the head.
  if (!html.includes(anchor)) throw new Error(`No place for the policy in ${page}`);
  writeFileSync(path, html.replace(anchor, `${anchor}<meta http-equiv="Content-Security-Policy" content="script-src 'self' ${[...hashes].join(" ")}"/>`));
  console.log(`csp: ${page} allows ${hashes.size} inline scripts`);
}
