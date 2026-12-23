# AGENTS.md

Guidance for coding agents (Claude Code, Cursor, Codex, …) working in this repo. Human docs live in [README.md](./README.md).

## Project

The website for Chiro Sint-Jan Houthulst: public pages plus an authenticated admin area. Postgres via Drizzle, auth via Clerk, uploads via UploadThing, UI with HeroUI 3 + Tailwind 4. Deployed on Vercel.

User-facing copy is **Dutch (Flemish)**. Code, comments, commits and PRs are English.

## Commands

```bash
mise run dev        # start local Postgres (and Docker if needed), then the dev server
pnpm dev            # dev server only
pnpm check          # lint + typecheck + Prettier: run before every commit
pnpm lint:fix       # ESLint autofix
pnpm format:write   # Prettier
pnpm build          # production build (needs Postgres: some pages prerender from the DB)
pnpm test:e2e       # Playwright smoke tests (e2e/)
pnpm db:generate    # create a migration after editing src/server/db/schema.ts
pnpm db:migrate     # apply migrations locally
pnpm db:seed        # reset local data to the seed (localhost only); production: see docs/seeding.md
```

Tool versions come from `mise.toml` (Node, pnpm). Local Postgres: `mise run db:up`.

## Layout

- `src/app/`: public routes. Server actions live next to their route in `actions.ts`.
- `src/app/(app)/`: admin and sign-in routes (`beheer/` gates access in its `layout.tsx`); Clerk only loads here.
- `src/content/site.ts`: all public-site copy and photos.
- `src/components/site/`: public-site building blocks (header, footer, buttons, error states).
- `src/components/admin/`: admin shell (navigation, page and section headers).
- `src/components/`: other shared UI (`ui/`, `icons/`).
- `src/features/`: per-feature queries, formatting and components (calendar, tents). Format fields only through each feature's `format.ts`, so every page shows them the same way.
- `src/server/db/`: Drizzle schema and client (`server-only`).
- `src/lib/`: auth helpers, site constants, utilities (`cn`).
- `drizzle/`: generated SQL migrations and snapshots.
- `e2e/`: Playwright smoke tests.

## Rules

- **Auth:** every server action that reads or writes admin data starts with `requireBeheerAccess()` or `requireAdminAuth()` from `~/lib/auth`. Never rely on the UI or the proxy alone.
- **Errors:** a failed save calls `errorToast(message, retry, error)` with the caught error, so it can tell "logged out", "changed meanwhile", "database down" and "offline" apart. A query that fails because the database is unreachable is rethrown (`rethrowIfUnavailable`), never shown as an empty section: then the last good page keeps serving.
- **Concurrent edits:** editors send the version they opened (`versionOf(row.updatedAt)`, settings: the fields' old values); update actions check it with `stillAt()` from `~/server/concurrency`.
- **Env:** add new variables to `src/env.js` (validated) and `.env.example`. Import `env` from `~/env`; don't read `process.env` directly.
- **Database:** change `schema.ts`, then `pnpm db:generate`. Never hand-write a migration without its snapshot. Deploys apply migrations automatically: production to the `public` schema, previews to a shared `preview` schema in the same database (`src/server/db/schema-name.ts`), so previews never touch production data. Migrations are generated for `public`; the deploy script rewrites them for `preview`, so never reference another schema by hand. Keep migrations backwards compatible (expand, deploy, then contract), because the old production build keeps serving until the new one is live.
- **Drizzle:** `delete` and `update` must have a `where` (enforced by ESLint).
- **Imports:** use the `~/` alias for `src/`; use `import type` for type-only imports.
- **Styling:** Tailwind classes, merged with `cn()` from `~/lib/cn`. The public site uses the brand tokens in `src/styles/globals.css` and `src/components/site/`; the admin area uses HeroUI.
- **UI:** follow [docs/ui-guidelines.md](./docs/ui-guidelines.md) (content, type, colour, buttons, forms, errors, motion) and avoid the patterns in [docs/unslop.md](./docs/unslop.md).
- **Dependencies:** pnpm only. Renovate manages updates; overrides live in `pnpm-workspace.yaml`.

## Git

- Branch from `main` as `feature/*`, `fix/*` or `chore/*`; open a PR. CI must be green.
- PRs are squash-merged, so the PR title becomes the commit message: write it as a short imperative sentence.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
