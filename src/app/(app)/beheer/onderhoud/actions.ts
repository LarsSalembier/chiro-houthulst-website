"use server";

import { refreshSite } from "~/server/cache";
import { z } from "zod";
import { requireBeheerAccess } from "~/lib/auth";
import { db } from "~/server/db/db";
import { parseLeidingSeed } from "~/server/seed/leiding.ts";
import { SEED_PARTS, runSeed, type SeedPart } from "~/server/seed/run.ts";

/**
 * Fills the live database with the seed, without deleting or overwriting
 * anything someone filled in. Only an account explicitly marked as
 * websitebeheerder may run it (not the fallback for older admins).
 */
export async function seedProduction(
  parts: SeedPart[],
  confirm: string,
  /** The contents of seed-data/leiding.json, never committed. */
  leidingFile: string | null,
) {
  const access = await requireBeheerAccess();
  if (!access.account.isSiteAdmin) throw new Error("Not allowed");
  if (confirm.trim().toLowerCase() !== "seed") {
    throw new Error("Typ seed om te bevestigen");
  }
  const chosen = z.array(z.enum(SEED_PARTS)).min(1).parse(parts);
  if (chosen.includes("leiding") && !leidingFile) {
    throw new Error("Kies het leidingsbestand (leiding.json)");
  }
  if (leidingFile && leidingFile.length > 500_000) {
    throw new Error("Het leidingsbestand is te groot");
  }
  const leiding = leidingFile ? parseLeidingSeed(leidingFile) : undefined;
  const report = await runSeed(db, {
    mode: "production",
    parts: chosen,
    leiding,
  });
  refreshSite();
  return report;
}
