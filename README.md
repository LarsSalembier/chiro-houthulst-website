# Chiro Houthulst

[![CI](https://github.com/LarsSalembier/chiro-houthulst-website/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/LarsSalembier/chiro-houthulst-website/actions/workflows/ci.yml)
[![Website](https://img.shields.io/website?url=https%3A%2F%2Fwww.chirohouthulst.be&label=chirohouthulst.be)](https://www.chirohouthulst.be)

The website for Chiro Sint-Jan Houthulst: [www.chirohouthulst.be](https://www.chirohouthulst.be).

**Stack:** Next.js 16, React 19, TypeScript, HeroUI 3, Tailwind CSS 4, PostgreSQL + Drizzle, Clerk, UploadThing, Vercel.

## Getting started

Requirements: [mise](https://mise.jdx.dev/) (installs Node and pnpm) and Docker.

```bash
mise install          # Node + pnpm
cp .env.example .env  # fill in the Clerk and UploadThing keys
mise run setup        # install deps, start Postgres, run migrations
mise run dev          # http://localhost:3000
```

## Commands

| Command             | Description                                    |
| ------------------- | ---------------------------------------------- |
| `pnpm dev`          | Dev server                                     |
| `pnpm check`        | Lint, typecheck and format check (same as CI)  |
| `pnpm lint:fix`     | Fix lint issues                                |
| `pnpm format:write` | Format all files                               |
| `pnpm build`        | Production build (needs Postgres)              |
| `pnpm test:e2e`     | Playwright smoke tests (needs Postgres)        |
| `pnpm db:generate`  | Create a migration from changes in `schema.ts` |
| `pnpm db:migrate`   | Apply migrations                               |
| `pnpm db:studio`    | Browse the database                            |
| `mise run db:up`    | Start local Postgres (`db:down` to stop)       |

## Environment variables

See [`.env.example`](./.env.example). Variables are validated in [`src/env.js`](./src/env.js).

| Variable                            | Purpose                          |
| ----------------------------------- | -------------------------------- |
| `POSTGRES_URL`                      | Postgres connection string       |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk publishable key            |
| `CLERK_SECRET_KEY`                  | Clerk secret key                 |
| `UPLOADTHING_TOKEN`                 | UploadThing token                |
| `GOOGLE_SITE_VERIFICATION`          | Google Search Console (optional) |

Locally and on preview deployments, use the Clerk **Development** keys; production uses the **Production** keys.

## Project structure

```
src/
├── app/          # Routes, layouts and server actions
│   └── beheer/   # Admin area (requires sign-in)
├── components/   # Shared UI
├── features/     # Feature components (home, calendar)
├── server/db/    # Drizzle schema and client
├── lib/          # Auth helpers, utilities
└── env.js        # Environment validation
drizzle/          # SQL migrations
e2e/              # Playwright smoke tests
scripts/          # Deploy scripts
```

## Deployment

Vercel deploys `main` to production and every PR to a preview.

Production deploys apply pending database migrations before building ([`scripts/migrate-on-deploy.mjs`](./scripts/migrate-on-deploy.mjs)). Preview deployments use the production database but never migrate it, so keep migrations backwards compatible.

## Contributing

Branch from `main`, open a PR and make sure CI is green. PRs are squash-merged. Dependency updates come from Renovate. Coding agents: see [`AGENTS.md`](./AGENTS.md).

## License

Copyright © 2024–2026 Lars Salembier. All rights reserved. See [LICENSE](./LICENSE).
