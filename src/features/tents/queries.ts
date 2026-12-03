import "server-only";

import { asc, eq } from "drizzle-orm";
import { slugify } from "~/lib/slug";
import { cachedContent } from "~/server/cache";
import { db } from "~/server/db/db";
import { tentRentals, tentRentalTerms } from "~/server/db/schema";

export const getActiveTents = cachedContent("tents", () =>
  db
    .select()
    .from(tentRentals)
    .where(eq(tentRentals.active, true))
    .orderBy(asc(tentRentals.name)),
);

export type Tent = Awaited<ReturnType<typeof getActiveTents>>[number];

/** "grote-tent": a tent's part of the URL. */
export const tentSlug = (tent: { name: string }) => slugify(tent.name);

/** Only active tents have a public page; old numeric links still resolve. */
export async function getActiveTentBySlug(slug: string) {
  const tents = await getActiveTents();
  return (
    (/^\d+$/.test(slug)
      ? tents.find((t) => t.id === Number(slug))
      : tents.find((t) => tentSlug(t) === slug)) ?? null
  );
}

export const getActiveTerms = cachedContent("tent-terms", () =>
  db
    .select()
    .from(tentRentalTerms)
    .where(eq(tentRentalTerms.active, true))
    .orderBy(asc(tentRentalTerms.order)),
);
