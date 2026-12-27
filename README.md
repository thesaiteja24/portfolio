# thesaiteja.dev

Portfolio site with a MongoDB-backed admin. Next.js (App Router), TypeScript, Tailwind CSS, Motion.

## Run it

Needs Node 22 or newer and [Bun](https://bun.sh).

```bash
bun install
bun run dev            # http://localhost:3000
```

With no environment variables the public site renders the starter content from
`src/lib/content/seed.ts`, and `/admin` is switched off.

## Turn on the admin

1. Create a MongoDB Atlas cluster and a database user with read/write on the `portfolio` database only.
2. Under Network Access, allow your IP (and see the deployment notes for Vercel).
3. `cp .env.example .env.local`
4. Set `MONGODB_URI` and `ADMIN_EMAIL`.
5. `bun run admin:hash`, type a password, and paste the printed line into `.env.local`.
6. For local work set `NEXT_PUBLIC_SITE_URL=http://localhost:3000`.
7. `bun run dev`, open `/admin`, sign in, choose **Import starter content**.

Import never overwrites existing documents. After it, the database is the source of
truth and editing `seed.ts` has no effect.

## Before you publish

The starter case studies were drafted from the mobile repositories and are **not live**.
Open each in `/admin`, check every claim, confirm you are allowed to share it, replace the
`[TODO …]` note in Outcomes, then publish. Publishing is refused while a TODO remains.

The drafts are also stored in `src/lib/content/seed.ts`. Keep the Git repository private,
or remove that text once it is in your database.

Also add your contact email and links under **Homepage**.

A project appears nowhere public (page, sitemap or `/llms.txt`) until its case study is published.

## How editing works

| Change | Goes live |
| --- | --- |
| Project and site text | On **Publish** |
| Project order and visibility | Immediately |
| Homepage section order and visibility | On **Publish** |
| Theme (the **Appearance** page) | Immediately |

**Preview saved draft** shows unpublished content to the signed-in admin only.

The stack diagram is not edited in `/admin`: its parts, wires and colours are data in
`src/components/site/network/layouts.ts`.

Case study text is MDX: Markdown (including tables and code blocks) plus `<Callout title="…">` and
`<Figure src="…" alt="…" caption="…" />`. JavaScript and raw HTML are refused, because the text is
database content and MDX can otherwise run code on the server. Add components in `src/lib/mdx.ts`
and `src/components/site/Mdx.tsx`.
Each section has its own address, for example `/projects/convolyst#trade-offs`.
Images are referenced by URL, or put a file in `public/` and use `/file.png`. There is no upload tool.

## Commands

| Command | Does |
| --- | --- |
| `bun run dev` | Development server |
| `bun run build` / `bun run start` | Production build and server |
| `bun run check` | Type check, lint and unit tests |
| `bun run test:e2e` | Browser tests (run `bunx playwright install chromium` once) |
| `bun run admin:hash` | Create `ADMIN_PASSWORD_HASH` |

The signed-in browser test is skipped unless `E2E_ADMIN_EMAIL` and `E2E_ADMIN_PASSWORD` are set. It
writes to the database in `.env.local`, so never run it against the live one.

More: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Credits

Some components come from [Aceternity UI](https://ui.aceternity.com) (check its licence before making
this repository public). Brand marks are from Simple Icons and remain their owners' trademarks. Geist and
Source Serif 4 are under the SIL Open Font License; the texts are in `src/app/fonts/`.
