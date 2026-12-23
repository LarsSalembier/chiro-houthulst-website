<div align="center">

<img src="src/app/icon.png" alt="Chiro Houthulst logo" width="96" height="96" />

# Chiro Houthulst

The website for Chiro Sint-Jan Houthulst: [www.chirohouthulst.be](https://www.chirohouthulst.be)

[![CI](https://github.com/LarsSalembier/chiro-houthulst-website/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/LarsSalembier/chiro-houthulst-website/actions/workflows/ci.yml)
[![Website](https://img.shields.io/website?url=https%3A%2F%2Fwww.chirohouthulst.be&label=chirohouthulst.be&up_message=online&down_message=offline)](https://www.chirohouthulst.be)
[![Renovate](https://img.shields.io/badge/Renovate-enabled-1A1F6C?logo=renovate&logoColor=white)](./renovate.json)

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![HeroUI](https://img.shields.io/badge/HeroUI-3-000000?logo=heroui&logoColor=white)](https://www.heroui.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Drizzle](https://img.shields.io/badge/Drizzle-ORM-C5F74F?logo=drizzle&logoColor=black)](https://orm.drizzle.team/)
[![Clerk](https://img.shields.io/badge/Clerk-auth-6C47FF?logo=clerk&logoColor=white)](https://clerk.com/)
[![UploadThing](https://img.shields.io/badge/UploadThing-uploads-E11D48)](https://uploadthing.com/)
[![Vercel](https://img.shields.io/badge/Vercel-hosting-000000?logo=vercel&logoColor=white)](https://vercel.com/)
[![Node.js](https://img.shields.io/badge/Node.js-26-5FA04E?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![pnpm](https://img.shields.io/badge/pnpm-12-F69220?logo=pnpm&logoColor=white)](https://pnpm.io/)
[![mise](https://img.shields.io/badge/mise-tooling-yellow)](https://mise.jdx.dev/)

</div>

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
| `mise run dev`      | Start local Postgres, then the dev server      |
| `pnpm dev`          | Dev server only                                |
| `pnpm check`        | Lint, typecheck and format check (same as CI)  |
| `pnpm lint:fix`     | Fix lint issues                                |
| `pnpm format:write` | Format all files                               |
| `pnpm build`        | Production build (needs Postgres)              |
| `pnpm test:e2e`     | Playwright smoke tests (needs Postgres)        |
| `pnpm db:generate`  | Create a migration from changes in `schema.ts` |
| `pnpm db:migrate`   | Apply migrations                               |
| `pnpm db:seed`      | Fill the local database (see docs/seeding.md)  |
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

Every deploy applies pending database migrations before building ([`scripts/migrate-on-deploy.mjs`](./scripts/migrate-on-deploy.mjs)). Production uses the `public` schema. Preview deployments use the same database but keep their own data in a `preview` schema ([`src/server/db/schema-name.ts`](./src/server/db/schema-name.ts)), so testing a PR never touches the real site. All previews share that one schema.

- **Fill the preview data:** open `/beheer/onderhoud` on a preview and run the seed (see [docs/seeding.md](./docs/seeding.md)).
- **Reset the preview data:** run `DROP SCHEMA preview CASCADE;` on the production database, then redeploy a preview. It recreates the schema from the migrations.

## Contributing

Branch from `main`, open a PR and make sure CI is green. PRs are squash-merged. Dependency updates come from Renovate. Coding agents: see [`AGENTS.md`](./AGENTS.md).

## License

Copyright © 2024–2026 Lars Salembier. All rights reserved. See [LICENSE](./LICENSE).

## Seed data

How to fill a database with the afdelingen, leiding, calendar and other starting data, locally and on production: [docs/seeding.md](./docs/seeding.md).
