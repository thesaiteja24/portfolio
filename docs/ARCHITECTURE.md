# Architecture

```
src/app                   the page, metadata, sitemap, robots, social image, /llms.txt
src/app/fonts             self-hosted fonts and their licences
src/content               the text on the page
src/components/shared     pieces used across the page: Button, Section, Rule, Selected, Logo, ProfileLinks, BackToTop, JsonLd
src/components/header     navbar, the site menu and the theme switch
src/components/sections   the homepage blocks (Hero, Stack, Contact) and their registry
src/components/effects    decoration: hero sky and stars, the character field
src/components/diagram    <Diagram data={...}>: layout (data to positions), Card, DeviceCard, Group, Wire,
                          config (colours, icons, timing)
src/components/ui         copied from Aceternity; kept as published
src/hooks                 shared client hooks
src/lib                   site URL, wire routing, character trail maths
tests                     unit tests (node --test); tests/e2e holds the browser tests (Playwright)
```

- Diagrams are laid out and routed at build time; none of that code is sent to the browser.
- Every route is prerendered at build time. There is no server data and no secret.
- Homepage sections are a registry in `components/sections/index.tsx`; `site.sections` sets order and visibility.
- A Content-Security-Policy and related headers are set in `next.config.ts`. After the build,
  `scripts/csp-hashes.mjs` limits inline scripts to the ones each page holds, by hash.
