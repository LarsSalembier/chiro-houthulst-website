/**
 * Applies pending Drizzle migrations during Vercel builds.
 *
 * - Production (`VERCEL_ENV=production`) migrates the "public" schema.
 * - Preview deployments use the same database but their own "preview" schema
 *   (see src/server/db/schema-name.ts), so they migrate that one instead and
 *   never touch production data.
 * - Anything else (local builds, `vercel dev`) skips, unless `--force` is
 *   passed (CI does that to migrate its throwaway database).
 *
 * A failed migration fails the build, so new code never goes live against an
 * old schema.
 */
import { drizzle } from "drizzle-orm/postgres-js";
import { readMigrationFiles } from "drizzle-orm/migrator";
import postgres from "postgres";
import { DB_SCHEMA } from "../src/server/db/schema-name.ts";
import { acquireLock } from "./advisory-lock.mjs";

const MIGRATIONS_FOLDER = "drizzle";
// Arbitrary constants; serialize concurrent builds of the same environment.
const MIGRATION_LOCK_IDS = { public: 7_202_611, preview: 7_202_612 };

const vercelEnv = process.env.VERCEL_ENV;
const force = process.argv.includes("--force");

if (vercelEnv !== "production" && vercelEnv !== "preview" && !force) {
  console.log(
    `[migrate] Skipping: VERCEL_ENV=${vercelEnv ?? "unset"} (only production and preview migrate).`,
  );
  process.exit(0);
}

const url = process.env.POSTGRES_URL;
if (!url) {
  console.error("[migrate] POSTGRES_URL is not set.");
  process.exit(1);
}

/**
 * The migration files are generated for "public" and qualify foreign keys
 * and enums with it. For another schema, point those at it and resolve the
 * unqualified names there too. `SET LOCAL` only lasts for the migration's
 * transaction, so it also works through a transaction-mode pooler.
 */
function migrationsFor(schema) {
  const migrations = readMigrationFiles({
    migrationsFolder: MIGRATIONS_FOLDER,
  });
  if (schema === "public") return migrations;
  return migrations.map((migration) => ({
    ...migration,
    sql: [
      `SET LOCAL search_path TO "${schema}"`,
      ...migration.sql.map((statement) =>
        statement.replaceAll('"public".', `"${schema}".`),
      ),
    ],
  }));
}

const sql = postgres(url, { max: 1, onnotice: () => undefined });
const lockId = MIGRATION_LOCK_IDS[DB_SCHEMA];
// Production keeps Drizzle's default bookkeeping table (drizzle schema);
// preview keeps its own inside the preview schema, so dropping that schema
// resets everything.
const migrationsSchema = DB_SCHEMA === "public" ? "drizzle" : DB_SCHEMA;

try {
  await acquireLock(sql, lockId, { label: "migrate" });
  console.log(`[migrate] Applying pending migrations to "${DB_SCHEMA}" ...`);
  const db = drizzle(sql);
  // What drizzle-orm/postgres-js/migrator's migrate() does, with our files.
  await db.dialect.migrate(migrationsFor(DB_SCHEMA), db.session, {
    migrationsFolder: MIGRATIONS_FOLDER,
    migrationsSchema,
  });
  const [{ count }] = await sql`
    select count(*)::int as count
    from ${sql(migrationsSchema)}.__drizzle_migrations
  `;
  console.log(`[migrate] Done. ${count} migrations applied in total.`);
} catch (error) {
  console.error("[migrate] Migration failed; aborting build.", error);
  process.exitCode = 1;
} finally {
  await sql`select pg_advisory_unlock(${lockId})`.catch(() => undefined);
  await sql.end();
}
