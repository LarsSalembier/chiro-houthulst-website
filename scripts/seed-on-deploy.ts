/**
 * Seeds production or preview during the Vercel build, right after the
 * migrations, from the `SEED_LEIDING` environment variable (the contents of
 * seed-data/leiding.json, uploaded with `pnpm seed:push`).
 *
 * What it does depends on SEED_ON_DEPLOY (src/server/seed/deploy-mode.ts):
 * - "reset": every deploy clears the data (accounts stay) and writes the
 *   whole seed again, like `pnpm db:seed` locally. Needs SEED_LEIDING.
 * - "fill": the seed of Websitebeheer → Onderhoud, only adding what is
 *   missing, and only when the leidingsbestand changed since the last time
 *   (a hash is kept in site_settings), so edits aren't undone.
 * - "off": nothing.
 *
 * Skips outside Vercel builds. A seed that fails fails the build, like a
 * failed migration.
 */
import { createHash } from "node:crypto";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../src/server/db/schema.ts";
import { DB_SCHEMA } from "../src/server/db/schema-name.ts";
import { SEED_ON_DEPLOY } from "../src/server/seed/deploy-mode.ts";
import { acquireLock } from "./advisory-lock.mjs";
import { parseLeidingSeed } from "../src/server/seed/leiding.ts";
import { runSeed } from "../src/server/seed/run.ts";

/** Where the hash of the last applied file is kept. */
const STATE_KEY = "seed";
// Arbitrary constants; keep concurrent builds from seeding twice.
const SEED_LOCK_IDS = { public: 7_202_621, preview: 7_202_622 };

const log = (message: string) => console.log(`[seed] ${message}`);

const vercelEnv = process.env.VERCEL_ENV;
if (vercelEnv !== "production" && vercelEnv !== "preview") {
  log(`Skipping: VERCEL_ENV=${vercelEnv ?? "unset"}.`);
  process.exit(0);
}
if (SEED_ON_DEPLOY === "off") {
  log("Skipping: SEED_ON_DEPLOY is off.");
  process.exit(0);
}
const file = process.env.SEED_LEIDING;
if (!file) {
  if (SEED_ON_DEPLOY === "reset") {
    // A reset without it would remove the whole leidingsploeg.
    console.error(
      "[seed] SEED_ON_DEPLOY is reset but SEED_LEIDING is not set: run `pnpm seed:push` (docs/seeding.md).",
    );
    process.exit(1);
  }
  log("Skipping: SEED_LEIDING is not set (see docs/seeding.md).");
  process.exit(0);
}
const url = process.env.POSTGRES_URL;
if (!url) {
  console.error("[seed] POSTGRES_URL is not set.");
  process.exit(1);
}

const leiding = parseLeidingSeed(file);
const hash = createHash("sha256").update(file).digest("hex");
const sql = postgres(url, { max: 1, onnotice: () => undefined });
const db = drizzle(sql, { schema });
const lockId = SEED_LOCK_IDS[DB_SCHEMA];

try {
  await acquireLock(sql, lockId, { label: "seed" });
  const [state] = await db
    .select({ value: schema.siteSettings.value })
    .from(schema.siteSettings)
    .where(eq(schema.siteSettings.key, STATE_KEY))
    .limit(1);
  const unchanged =
    (state?.value as { hash?: string } | undefined)?.hash === hash;
  if (SEED_ON_DEPLOY === "fill" && unchanged) {
    log(`Leidingsbestand unchanged: nothing to do in "${DB_SCHEMA}".`);
  } else {
    const mode = SEED_ON_DEPLOY === "reset" ? "reset" : "production";
    log(
      mode === "reset"
        ? `Resetting "${DB_SCHEMA}" to the seed ...`
        : `New leidingsbestand: filling in "${DB_SCHEMA}" ...`,
    );
    const report = await runSeed(db, { mode, leiding });
    for (const [part, line] of Object.entries(report)) log(`${part}: ${line}`);
    const value = { hash, appliedAt: new Date().toISOString() };
    await db
      .insert(schema.siteSettings)
      .values({ key: STATE_KEY, value })
      .onConflictDoUpdate({
        target: schema.siteSettings.key,
        set: { value, updatedAt: new Date() },
      });
    log("Done.");
  }
} catch (error) {
  console.error("[seed] Seeding failed; aborting build.", error);
  process.exitCode = 1;
} finally {
  await sql`select pg_advisory_unlock(${lockId})`.catch(() => undefined);
  await sql.end();
}
