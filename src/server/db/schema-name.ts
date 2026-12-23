/**
 * The Postgres schema that holds the site's tables.
 *
 * Preview deployments use the production database but keep their own data in
 * the "preview" schema, so testing a branch never touches the real site.
 * Production, local development and CI use "public".
 *
 * Reads `process.env` directly instead of `~/env`: plain Node (the deploy
 * migration and the seed script) imports this file too, without the alias.
 * `VERCEL_ENV` is set by Vercel at build time and at runtime.
 */
export const DB_SCHEMA =
  process.env.VERCEL_ENV === "preview" ? "preview" : "public";
