"use server";

import { refreshSite } from "~/server/cache";
import { changedMeanwhile, stillAt, type Version } from "~/server/concurrency";
import { db } from "~/server/db/db";
import { tentRentals, tentRentalTerms } from "~/server/db/schema";
import { and, asc, eq } from "drizzle-orm";
import { requireCapability, requireLeidingAuth } from "~/lib/auth";
import type { RentalCategory } from "~/features/tents/format";

export async function getAllTentRentals() {
  await requireLeidingAuth();
  return await db.select().from(tentRentals).orderBy(asc(tentRentals.name));
}

export async function createTentRental(data: {
  name: string;
  description?: string;
  price: number;
  priceUnit?: string | null;
  deposit?: number | null;
  size?: string | null;
  capacity?: number | null;
  category?: RentalCategory;
  imageUrl?: string;
  active?: boolean;
}) {
  await requireCapability("rentals");

  const [tentRental] = await db
    .insert(tentRentals)
    .values({
      name: data.name,
      description: data.description ?? "",
      price: data.price,
      priceUnit: data.priceUnit ?? null,
      deposit: data.deposit ?? null,
      size: data.size ?? null,
      capacity: data.capacity ?? null,
      category: data.category ?? "tent",
      imageUrl: data.imageUrl ?? "",
      active: data.active ?? true,
    })
    .returning();

  refreshSite();

  return tentRental;
}

export async function updateTentRental(
  id: number,
  data: {
    name?: string;
    description?: string;
    price?: number;
    priceUnit?: string | null;
    deposit?: number | null;
    size?: string | null;
    capacity?: number | null;
    category?: RentalCategory;
    imageUrl?: string;
    active?: boolean;
  },
  /** The version the editor opened (see concurrency.ts). */
  version?: Version,
) {
  await requireCapability("rentals");

  const [tentRental] = await db
    .update(tentRentals)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(and(eq(tentRentals.id, id), stillAt(tentRentals.updatedAt, version)))
    .returning();
  if (!tentRental) changedMeanwhile();

  refreshSite();

  return tentRental;
}

export async function deleteTentRental(id: number) {
  await requireCapability("rentals");

  await db.delete(tentRentals).where(eq(tentRentals.id, id));

  refreshSite();
}

export async function getAllTentRentalTerms() {
  await requireLeidingAuth();
  return await db
    .select()
    .from(tentRentalTerms)
    .orderBy(asc(tentRentalTerms.order));
}

export async function createTentRentalTerm(data: {
  text: string;
  order?: number;
  active?: boolean;
}) {
  await requireCapability("rentals");

  const [term] = await db
    .insert(tentRentalTerms)
    .values({
      text: data.text,
      order: data.order ?? 0,
      active: data.active ?? true,
    })
    .returning();

  refreshSite();

  return term;
}

export async function updateTentRentalTerm(
  id: number,
  data: {
    text?: string;
    order?: number;
    active?: boolean;
  },
  /** The version the editor opened (see concurrency.ts). */
  version?: Version,
) {
  await requireCapability("rentals");

  const [term] = await db
    .update(tentRentalTerms)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(tentRentalTerms.id, id),
        stillAt(tentRentalTerms.updatedAt, version),
      ),
    )
    .returning();
  if (!term) changedMeanwhile();

  refreshSite();

  return term;
}

export async function deleteTentRentalTerm(id: number) {
  await requireCapability("rentals");

  await db.delete(tentRentalTerms).where(eq(tentRentalTerms.id, id));

  refreshSite();
}
