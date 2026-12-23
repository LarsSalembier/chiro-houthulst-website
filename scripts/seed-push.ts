/**
 * Uploads seed-data/leiding.json (never committed: real people) to Vercel as
 * the sensitive SEED_LEIDING variable, for production and preview at once.
 * The next deploy of each applies it (scripts/seed-on-deploy.ts).
 *
 *   pnpm seed:push
 *
 * Needs the Vercel CLI, logged in and linked to the project.
 */
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { parseLeidingSeed } from "../src/server/seed/leiding.ts";

const FILE = new URL("../seed-data/leiding.json", import.meta.url);

let contents: string;
try {
  contents = readFileSync(FILE, "utf8");
} catch {
  console.error("[seed] seed-data/leiding.json not found.");
  process.exit(1);
}
// Refuse a broken file here rather than failing the next deploy.
try {
  const seed = parseLeidingSeed(contents);
  console.log(
    `[seed] Chirojaar ${seed.year}: ${seed.people.length} people. Uploading ...`,
  );
} catch (error) {
  console.error(`[seed] ${(error as Error).message}`);
  process.exit(1);
}

for (const environment of ["production", "preview"]) {
  const result = spawnSync(
    "vercel",
    [
      "env",
      "add",
      "SEED_LEIDING",
      "--environment",
      environment,
      "--sensitive",
      "--force",
      "--yes",
    ],
    { input: contents, stdio: ["pipe", "inherit", "inherit"] },
  );
  if (result.status !== 0) {
    console.error(`[seed] Uploading to ${environment} failed.`);
    process.exit(1);
  }
}
console.log(
  "[seed] Done. The next deploy of production and of each preview applies it.",
);
