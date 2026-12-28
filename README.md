# thesaiteja.dev

A one-page portfolio. Next.js (App Router), TypeScript, Tailwind CSS, Motion. Fully static: no database, no sign-in.

## Run it

Needs Node 22 or newer and [Bun](https://bun.sh).

```bash
bun install
bun run dev            # http://localhost:3000
```

## Change the content

| What | Where |
| --- | --- |
| Text, links, section order and visibility | `src/content/site.ts` |
| The diagram (cards, wires, positions) | `stack.diagram` in `src/content/site.ts` |
| Diagram colours and icons | `src/components/diagram/config.ts` |
| Colours and type | `src/app/globals.css` |

In a diagram, each card has a `wide` and a `tall` position as `[column, row]` on the dot grid. A wire
only names the two cards it joins (`api.right` fixes a side, `via` steers a path). `bun run check` fails
if cards collide or a wire is squeezed.

Commit and deploy to publish a change. Set `contact.email` to show an email button.

## Commands

| Command | Does |
| --- | --- |
| `bun run dev` | Development server |
| `bun run build` / `bun run start` | Production build and server |
| `bun run check` | Type check, lint and unit tests |
| `bun run test:e2e` | Browser tests (run `bunx playwright install chromium` once) |

More: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Credits

Some components come from [Aceternity UI](https://ui.aceternity.com) (check its licence before making
this repository public). Brand marks are from Simple Icons and remain their owners' trademarks. Geist and
Source Serif 4 are under the SIL Open Font License; the texts are in `src/app/fonts/`.
