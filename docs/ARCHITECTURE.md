# Architecture

```
src/app/(site)            public pages, prerendered and revalidated (5 min, or at once on publish)
src/app/admin             sign-in, editors, draft preview, server actions
src/app/fonts             self-hosted fonts and their licences
src/components/site       public components
  sections/               the homepage blocks: Hero, Stack, Contact
  header/                 navbar and theme switch
  hero/                   hero decoration, loaded after the page
  network/                stack diagram: layouts (data), Diagram (server), PauseOffscreen (client)
src/components/admin      editors and shared form fields
src/components/ui         copied from Aceternity; kept as published
src/hooks                 shared client hooks
src/lib/content           schema (Zod), seed, repository, knowledge export
src/lib                   db, auth, theme tokens, MDX, character trail maths
tests                     unit tests (node --test); tests/e2e holds the browser tests (Playwright)
```

## Data

- `site` (one document): `draft`, `published`, `theme`.
- `projects`: `slug`, `order`, `visible`, `draft`, `published`, `updatedAt`, `publishedAt`.
- `sessions`, `loginAttempts`: expire through TTL indexes.

Public reads only ever use `published` and `visible`.

## Security

- One admin, from environment variables. Passwords are scrypt hashes.
- Opaque session token in an HttpOnly, SameSite=Strict cookie; only its hash is stored. 12-hour life.
- Every admin page and server action calls `requireAdmin()`. Keep that rule when adding one.
- Sign-in limit: 5 failures per address and 50 overall per 15 minutes.
- All input is validated on the server. Content is rendered as React elements, never raw HTML.
  Case study MDX is parsed, never evaluated, and only listed components are allowed.
- A Content-Security-Policy and related headers are set in `next.config.ts`.
- There is no second factor or password reset. To reset, generate a new hash.

## Moving to GitHub sign-in

Sessions are independent of how identity is proven. Add an OAuth start and callback route,
check the numeric GitHub user id against an env value, then create the same session row and
cookie that `signIn()` creates in `src/lib/auth.ts`. Update `authConfigured()` and the login page.

## Part 2: voice agent (not built)

`buildKnowledge()` in `src/lib/content/knowledge.ts` returns what a visitor can read, as
chunks with source URLs; `/llms.txt` already uses it. The agent should take its context from
that function only, so it cannot see drafts or admin data. It will need its own route,
rate limits and spending limits.

## Part 3: visual polish (not built)

- Homepage sections are a registry in `HomeSections.tsx`, one file each in `sections/`; content
  controls order and visibility.
  Add a `variant` field to the section schema to offer a second layout for a section.
- Theme tokens are CSS variables in `globals.css`; `themeCss()` overrides a validated subset.
