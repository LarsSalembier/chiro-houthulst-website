import "server-only";

import { and, asc, eq } from "drizzle-orm";
import { db } from "~/server/db/db";
import { tentRentals, tentRentalTerms } from "~/server/db/schema";

export async function getActiveTents() {
  return await db
    .select()
    .from(tentRentals)
    .where(eq(tentRentals.active, true))
    .orderBy(asc(tentRentals.name));
}

export type Tent = Awaited<ReturnType<typeof getActiveTents>>[number];

/** Only active tents have a public page. */
export async function getActiveTentById(id: number) {
  const [tent] = await db
    .select()
    .from(tentRentals)
    .where(and(eq(tentRentals.id, id), eq(tentRentals.active, true)))
    .limit(1);
  return tent ?? null;
}

export async function getActiveTerms() {
  return await db
    .select()
    .from(tentRentalTerms)
    .where(eq(tentRentalTerms.active, true))
    .orderBy(asc(tentRentalTerms.order));
}
