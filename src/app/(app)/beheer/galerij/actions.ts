"use server";

import { refreshSite } from "~/server/cache";
import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { DEFAULT_GALLERY } from "~/features/gallery/cover";
import { requireAdminAuth } from "~/lib/auth";
import { db } from "~/server/db/db";
import { photos } from "~/server/db/schema";

const url = z
  .string()
  .trim()
  .max(2000)
  .refine((v) => /^https?:\/\/\S+/.test(v), "Geef een volledige link");
const alt = z.string().trim().max(255);

function list() {
  return db.select().from(photos).orderBy(asc(photos.order), asc(photos.id));
}

export async function addPhotos(items: { url: string; alt: string }[]) {
  await requireAdminAuth();
  const value = z.array(z.object({ url, alt })).min(1).max(50).parse(items);
  const existing = await list();
  let order = (existing.at(-1)?.order ?? -1) + 1;
  await db.insert(photos).values(value.map((p) => ({ ...p, order: order++ })));
  refreshSite();
  return list();
}

/** Copies the built-in photos into the gallery, so they can be managed. */
export async function adoptDefaultPhotos() {
  await requireAdminAuth();
  const existing = await list();
  if (existing.length === 0) {
    await db
      .insert(photos)
      .values(
        DEFAULT_GALLERY.map((p, i) => ({ url: p.url, alt: p.alt, order: i })),
      );
  }
  refreshSite();
  return list();
}

export async function updatePhotoAlt(id: number, text: string) {
  await requireAdminAuth();
  await db
    .update(photos)
    .set({ alt: alt.parse(text) })
    .where(eq(photos.id, id));
  refreshSite();
}

export async function deletePhoto(id: number) {
  await requireAdminAuth();
  await db.delete(photos).where(eq(photos.id, id));
  refreshSite();
  return list();
}

export async function reorderPhotos(ids: number[]) {
  await requireAdminAuth();
  const order = z.array(z.number().int().positive()).max(500).parse(ids);
  await db.transaction(async (tx) => {
    for (const [index, id] of order.entries()) {
      await tx.update(photos).set({ order: index }).where(eq(photos.id, id));
    }
  });
  refreshSite();
}

/** Where a photo is used: the homepage strip, and/or as a stand-in cover. */
export async function setPhotoUse(
  id: number,
  use: { inStrip?: boolean; asCover?: boolean },
) {
  await requireAdminAuth();
  const value = z
    .object({
      inStrip: z.boolean().optional(),
      asCover: z.boolean().optional(),
    })
    .parse(use);
  await db.update(photos).set(value).where(eq(photos.id, id));
  refreshSite();
}
