# Chiro Houthulst Website

[![CI](https://github.com/LarsSalembier/chiro-houthulst-website/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/LarsSalembier/chiro-houthulst-website/actions/workflows/ci.yml)
[![Production](https://img.shields.io/website?url=https%3A%2F%2Fwww.chirohouthulst.be&label=Production&up_message=ONLINE&down_message=OFFLINE&up_color=success&down_color=critical)](https://www.chirohouthulst.be)
[![Vercel](https://img.shields.io/github/deployments/LarsSalembier/chiro-houthulst-website/Production?label=Vercel&logo=vercel&logoColor=white)](https://www.chirohouthulst.be)

[![Language](https://img.shields.io/badge/Language-TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Framework](https://img.shields.io/badge/Framework-Next.js_16-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![UI](https://img.shields.io/badge/UI-HeroUI_3-FF4ECD)](https://www.heroui.com/)
[![Styling](https://img.shields.io/badge/Styling-Tailwind_CSS_4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Database](https://img.shields.io/badge/Database-PostgreSQL-336791?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![ORM](https://img.shields.io/badge/ORM-Drizzle-C5F74F)](https://orm.drizzle.team/)
[![Auth](https://img.shields.io/badge/Auth-Clerk-6C47FF?logo=clerk&logoColor=white)](https://clerk.com/)
[![Uploads](https://img.shields.io/badge/Uploads-UploadThing-E11D48)](https://uploadthing.com/)
[![Package Manager](https://img.shields.io/badge/Package_Manager-pnpm-F69220?logo=pnpm&logoColor=white)](https://pnpm.io/)
[![Runtime](https://img.shields.io/badge/Node.js-26-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Tooling](https://img.shields.io/badge/Tooling-mise-yellow)](https://mise.jdx.dev/)
[![Deploy](https://img.shields.io/badge/Deploy-Vercel-000000?logo=vercel&logoColor=white)](https://vercel.com/)

## Overview

Official website and authenticated **beheer** area for **Chiro Sint-Jan Houthulst** — public pages for parents and visitors, plus calendar, tent rental, settings, and user management.

This repository is **private**.

|                    |                                                                                                              |
| ------------------ | ------------------------------------------------------------------------------------------------------------ |
| **Production**     | [https://www.chirohouthulst.be](https://www.chirohouthulst.be)                                               |
| **Source**         | [github.com/LarsSalembier/chiro-houthulst-website](https://github.com/LarsSalembier/chiro-houthulst-website) |
| **Default branch** | `main`                                                                                                       |
| **Deploy**         | Vercel — `main` → Production; PRs → Preview                                                                  |

### What this repo is

- Public Next.js site (home, contacts, tent rental, insurance info, legal pages)
- Authenticated `/beheer`: calendar, tent rental, settings (leiding = read-only; admin = full) + user/role management
- PostgreSQL schema + Drizzle migrations under `drizzle/`

### What this repo is not

- Not a headless CMS
- Not fully usable without Clerk + Postgres credentials
- Not the legacy public `chirohouthulst-website` repo (archived)

---

## Branching

| Branch      | Purpose                                             |
| ----------- | --------------------------------------------------- |
| `main`      | Production. Merge via PR only (squash).             |
| `feature/*` | Short-lived work branches (`fix/*`, `chore/*` too). |

Flow: `feature/*` → PR (CI + Vercel Preview) → squash-merge to `main` → Vercel Production (runs migrations first).

---

## Tech stack

| Layer              | Choice                                                                                                                         |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| Framework          | Next.js 16 (App Router, webpack build) + React 19                                                                              |
| Language           | TypeScript 6 (strict)                                                                                                          |
| UI                 | HeroUI 3, Tailwind CSS 4, Motion                                                                                               |
| Auth               | Clerk (Development locally / Preview; Production on live site)                                                                 |
| Data               | PostgreSQL + Drizzle ORM                                                                                                       |
| Forms / validation | TanStack Form + Zod 4                                                                                                          |
| API                | Server Actions                                                                                                                 |
| Uploads            | UploadThing                                                                                                                    |
| Package manager    | pnpm `12.23.0` (see `package.json` → `packageManager`)                                                                         |
| Tool versions      | [mise](https://mise.jdx.dev/) (`mise.toml`)                                                                                    |
| Agent tooling      | [`AGENTS.md`](./AGENTS.md) (Claude Code via `CLAUDE.md`, Cursor, Codex); MCP: Clerk + Vercel (`.mcp.json`, `.cursor/mcp.json`) |

---

## Quick start

### Prerequisites

- [mise](https://mise.jdx.dev/) (pins **Node 26** + **pnpm 12**; `.node-version` also works with nvm/fnm)
- Docker (local Postgres via Compose)
- Clerk **Development** keys
- UploadThing token (only needed when testing uploads)

### First-time setup

```bash
git clone https://github.com/LarsSalembier/chiro-houthulst-website.git
cd chiro-houthulst-website

mise install          # Node + pnpm from mise.toml
cp .env.example .env  # fill in Clerk Development (+ UploadThing) values

mise run setup        # pnpm install + Postgres + migrations
mise run dev          # http://localhost:3000
```

If port `5432` is already taken on your machine, change the host port in `docker-compose.yml` and the matching `POSTGRES_URL` in `.env`.

### Daily commands

| Task                     | Command                                                                           |
| ------------------------ | --------------------------------------------------------------------------------- |
| Dev server               | `mise run dev` or `pnpm dev`                                                      |
| Lint + typecheck         | `mise run check` or `pnpm check`                                                  |
| Production build         | `mise run build` or `pnpm build`                                                  |
| Start / stop Postgres    | `mise run db:up` / `mise run db:down`                                             |
| Apply migrations         | `mise run db:migrate` or `pnpm db:migrate`                                        |
| Drizzle Studio           | `mise run db:studio` or `pnpm db:studio`                                          |
| Format                   | `pnpm format:write`                                                               |
| Smoke tests (Playwright) | `pnpm test:e2e` (needs Postgres; builds + serves, or reuses a running `pnpm dev`) |

First time running the smoke tests: `pnpm exec playwright install chromium`.

Before opening a PR:

```bash
pnpm check   # lint + typecheck + Prettier, same as CI
```

CI runs lint, typecheck, Prettier, and the smoke tests (`e2e/`). The smoke-test job needs the repo variable `CLERK_PUBLISHABLE_KEY_DEV` and repo secret `CLERK_SECRET_KEY_DEV` (Clerk **Development** keys). Dependency updates arrive weekly via Renovate (`renovate.json`).

---

## Environment variables

Copy [`.env.example`](./.env.example) → `.env`. Never commit `.env`.

| Variable                            | Required | Purpose                                                                                                       |
| ----------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------- |
| `POSTGRES_URL`                      | yes      | PostgreSQL connection string (Drizzle)                                                                        |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | yes      | Clerk publishable key                                                                                         |
| `CLERK_SECRET_KEY`                  | yes      | Clerk secret key                                                                                              |
| `UPLOADTHING_TOKEN`                 | yes      | UploadThing app token (`/api/uploadthing` must stay publicly reachable; auth is in the file-route middleware) |
| `GOOGLE_SITE_VERIFICATION`          | no       | Google Search Console HTML-tag content                                                                        |

Validation lives in [`src/env.js`](./src/env.js) (`@t3-oss/env-nextjs`). Skip it with `SKIP_ENV_VALIDATION=1` (CI / Docker builds).

Domains: `chirohouthulst.be` → 308 redirect to `www.chirohouthulst.be` (Vercel project domain).

### Clerk: Development vs Production

| Where                 | Clerk instance | Keys                      |
| --------------------- | -------------- | ------------------------- |
| Local `.env`          | Development    | `pk_test_…` / `sk_test_…` |
| Vercel **Preview**    | Development    | `pk_test_…` / `sk_test_…` |
| Vercel **Production** | Production     | `pk_live_…` / `sk_live_…` |

Allowed origins:

- Development: `http://localhost:3000`, Vercel Preview URLs
- Production: `https://www.chirohouthulst.be`, `https://chirohouthulst.be`

Auth routes and redirects are set in code (`ClerkProvider` in `src/app/providers.tsx` and `clerkMiddleware` in `src/proxy.ts`), not env vars:

| Flow                                   | Destination                        |
| -------------------------------------- | ---------------------------------- |
| Sign-in / sign-up (no return URL)      | `/beheer`                          |
| Sign-in after hitting a protected page | back to that page (`redirect_url`) |
| Signed in, no `leiding`/`admin` role   | `/unauthorized`                    |
| Sign-out                               | `/`                                |
| Legacy `/leidingsportaal/*`            | permanent redirect → `/beheer`     |

Do **not** set `NEXT_PUBLIC_CLERK_*_FORCE_REDIRECT_URL` — that breaks return-to-page after login.

---

## Database

PostgreSQL with Drizzle ORM. Schema: [`src/server/db/schema.ts`](./src/server/db/schema.ts). Migrations: [`drizzle/`](./drizzle/).

```bash
pnpm db:generate   # create migration from schema changes
pnpm db:migrate    # apply migrations
pnpm db:push       # push schema directly (dev only — prefer migrate)
pnpm db:studio     # GUI
```

### Migrations on deploy

Vercel **production** builds run `pnpm db:migrate:deploy` ([`scripts/migrate-on-deploy.mjs`](./scripts/migrate-on-deploy.mjs)) before `next build` (see [`vercel.json`](./vercel.json)). A failed migration fails the deploy, so new code never goes live against an old schema.

Preview and Development deployments **skip** migrations: they currently share the production database, so a PR must never migrate it. Consequences:

- Keep migrations backwards compatible (expand → deploy → contract). The old deployment keeps serving while the new one builds, and previews run PR code against the not-yet-migrated schema.
- Generate migrations with `pnpm db:generate`; don't hand-write them without a snapshot.

Local default (Compose):

```
postgresql://postgres:password@localhost:5432/chiro-houthulst-website
```

---

## Available scripts

| Script                                                      | Description                    |
| ----------------------------------------------------------- | ------------------------------ |
| `pnpm dev`                                                  | Next.js dev server             |
| `pnpm build`                                                | Production build               |
| `pnpm start`                                                | Start production server        |
| `pnpm preview`                                              | Build + start                  |
| `pnpm lint` / `pnpm lint:fix`                               | ESLint                         |
| `pnpm typecheck`                                            | `tsc --noEmit`                 |
| `pnpm check`                                                | lint + typecheck + format (CI) |
| `pnpm format:write` / `pnpm format:check`                   | Prettier                       |
| `pnpm db:generate` / `db:migrate` / `db:push` / `db:studio` | Drizzle                        |
| `pnpm db:migrate:deploy`                                    | Production deploy migrations   |
| `pnpm test:e2e`                                             | Playwright smoke tests         |

---

## Project structure

```
src/
├── app/                 # Next.js App Router (pages, layouts, server actions)
│   ├── beheer/          # Hub (users, calendar, tent, settings)
│   ├── api/             # Route handlers (e.g. UploadThing)
│   └── ...              # Public pages
├── components/          # Shared UI
├── features/            # Feature modules (home, calendar)
├── server/db/           # Drizzle client + schema
├── lib/                 # Auth helpers, site constants
├── proxy.ts             # Clerk middleware (Next 16 proxy)
└── env.js               # Typed env validation
drizzle/                 # SQL migrations + meta
e2e/                     # Playwright smoke tests
scripts/                 # Deploy-time scripts (migrations)
```

---

## Deployment

- **Host:** Vercel (one project linked to this private repo)
- **URL:** [https://www.chirohouthulst.be](https://www.chirohouthulst.be)
- **Production branch:** `main`
- **Preview:** every PR gets a Vercel Preview deployment

### Vercel env checklist

| Variable            | Production                               | Preview                                    |
| ------------------- | ---------------------------------------- | ------------------------------------------ |
| `POSTGRES_URL`      | Hosted production DB                     | **Same DB as production** (see Migrations) |
| Clerk keys          | **Production** (`pk_live_` / `sk_live_`) | **Development** (`pk_test_` / `sk_test_`)  |
| `UPLOADTHING_TOKEN` | Production app                           | Dev / preview app                          |

CLI (optional):

```bash
npx vercel login
npx vercel link   # once per clone; .vercel/ is gitignored
```

Clerk sign-in/sign-up routes and redirects are configured in code, not in Vercel.

---

## Repository setup

| Area              | Setup                                                                                                                                                                                                                      |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CI                | [`.github/workflows/ci.yml`](./.github/workflows/ci.yml): lint, typecheck, Prettier, Playwright smoke tests. Actions pinned to commit SHAs; shared setup in [`.github/actions/setup`](./.github/actions/setup/action.yml). |
| Dependencies      | [Renovate](./renovate.json): weekly grouped PR, non-major updates auto-merge when CI is green. Dependabot alerts on. Overrides in `pnpm-workspace.yaml`.                                                                   |
| Issues / PRs      | Issue forms and PR template in [`.github/`](./.github/); labels `type: *`, `area: *`, `dependencies`.                                                                                                                      |
| Merging           | Squash only; PR title becomes the commit message. Branches are deleted after merge.                                                                                                                                        |
| Branch protection | Not available on the free plan for private repos: CI is not enforced, so don't merge red PRs.                                                                                                                              |
| Editors           | `.editorconfig`, `.vscode/` (format on save, ESLint fix, recommended extensions).                                                                                                                                          |
| Security          | [`SECURITY.md`](./SECURITY.md); secrets only in `.env`, Vercel and GitHub Actions.                                                                                                                                         |

---

## License

Private (`UNLICENSED`). All rights reserved, Chiro Sint-Jan Houthulst.
