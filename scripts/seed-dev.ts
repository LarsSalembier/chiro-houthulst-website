/**
 * Fills a LOCAL database with a realistic Chirojaar: the Chirozondagen with
 * holidays, every activity, the afdelingen, this year's leiding and our
 * locations. Replaces every event on each run.
 *
 *   pnpm db:seed
 *
 * The leiding comes from seed-data/leiding.json (git-ignored); without
 * it, that part is skipped.
 *
 * Refuses anything but localhost, except the preview schema of a remote
 * database with `--preview` (see docs/seeding.md, "Preview"). Production
 * gets the same data, without deleting anything, via Websitebeheer →
 * Onderhoud.
 */
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../src/server/db/schema.ts";
import { DB_SCHEMA } from "../src/server/db/schema-name.ts";
import { existsSync, readFileSync } from "node:fs";
import { parseLeidingSeed } from "../src/server/seed/leiding.ts";
import { runSeed } from "../src/server/seed/run.ts";

/** Real people: never committed (the repo is public), see leiding.ts. */
const LEIDING_FILE = new URL("../seed-data/leiding.json", import.meta.url);

const url = process.env.POSTGRES_URL;
if (!url) {
  console.error("[seed] POSTGRES_URL is not set (copy .env.example to .env).");
  process.exit(1);
}
const host = new URL(url).hostname;
const isLocal = ["localhost", "127.0.0.1", "::1"].includes(host);
// `pnpm db:seed:preview`: the preview schema of a remote database. Preview
// data is disposable, so the same wipe-and-replace seed is fine there.
const previewOnly = process.argv.includes("--preview");
if (previewOnly && DB_SCHEMA !== "preview") {
  console.error("[seed] --preview needs VERCEL_ENV=preview.");
  process.exit(1);
}
if (!isLocal && !previewOnly) {
  console.error(
    `[seed] Refusing to seed ${host}: this wipes every event. Local databases only (or pnpm db:seed:preview).`,
  );
  process.exit(1);
}
console.log(`[seed] Seeding schema "${DB_SCHEMA}" on ${host}.`);

const sql = postgres(url, { max: 1, onnotice: () => {} });
try {
  const leiding = existsSync(LEIDING_FILE)
    ? parseLeidingSeed(readFileSync(LEIDING_FILE, "utf8"))
    : undefined;
  const report = await runSeed(drizzle(sql, { schema }), {
    mode: "reset",
    leiding,
  });
  for (const [part, line] of Object.entries(report)) {
    console.log(`[seed] ${part}: ${line}`);
  }
} finally {
  await sql.end();
}
