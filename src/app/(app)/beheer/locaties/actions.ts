"use server";

import { refreshSite } from "~/server/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { requireAdminAuth } from "~/lib/auth";
import { db } from "~/server/db/db";
import { locations } from "~/server/db/schema";

const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullable()
    .transform((v) => v || null);

const locationSchema = z.object({
  name: z.string().trim().min(1, "Geef een naam").max(100),
  street: optional(255),
  postalCode: optional(10),
  city: optional(100),
  directions: optional(2000),
  description: optional(2000),
  mapsUrl: optional(2000).refine(
    (v) => v === null || /^https?:\/\/\S+/.test(v),
    "Geef een volledige link, met https://",
  ),
});

export type LocationInput = z.input<typeof locationSchema>;

/** Saves a place (the Chiro's own address too). */
export async function saveLocation(id: number | null, input: LocationInput) {
  await requireAdminAuth();
  const value = locationSchema.parse(input);
  const [row] =
    id === null
      ? await db.insert(locations).values(value).returning()
      : await db
          .update(locations)
          .set({ ...value, updatedAt: new Date() })
          .where(eq(locations.id, id))
          .returning();
  if (!row) throw new Error("Location not found");
  refreshSite();
  return row;
}

export async function deleteLocation(id: number) {
  await requireAdminAuth();
  // The Chiro's own address can't be deleted; pick another one first.
  await db
    .delete(locations)
    .where(and(eq(locations.id, id), eq(locations.isHome, false)));
  refreshSite();
}
