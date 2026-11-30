/**
 * Applies pending Drizzle migrations during Vercel production builds.
 *
 * Preview and Development deployments share the production database, so they
 * must never migrate it: only `VERCEL_ENV=production` runs migrations. A failed
 * migration fails the build, so new code never goes live against an old schema.
 */
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

// Arbitrary constant; serializes concurrent production builds.
const MIGRATION_LOCK_ID = 7_202_611;

const vercelEnv = process.env.VERCEL_ENV;
const force = process.argv.includes("--force");

if (vercelEnv !== "production" && !force) {
  console.log(
    `[migrate] Skipping: VERCEL_ENV=${vercelEnv ?? "unset"} (only production migrates).`,
  );
  process.exit(0);
}

const url = process.env.POSTGRES_URL;
if (!url) {
  console.error("[migrate] POSTGRES_URL is not set.");
  process.exit(1);
}

const sql = postgres(url, { max: 1, onnotice: () => undefined });

try {
  await sql`select pg_advisory_lock(${MIGRATION_LOCK_ID})`;
  console.log("[migrate] Applying pending migrations from ./drizzle ...");
  await migrate(drizzle(sql), { migrationsFolder: "drizzle" });
  const [{ count }] =
    await sql`select count(*)::int as count from drizzle.__drizzle_migrations`;
  console.log(`[migrate] Done. ${count} migrations applied in total.`);
} catch (error) {
  console.error("[migrate] Migration failed; aborting build.", error);
  process.exitCode = 1;
} finally {
  await sql`select pg_advisory_unlock(${MIGRATION_LOCK_ID})`.catch(
    () => undefined,
  );
  await sql.end();
}
