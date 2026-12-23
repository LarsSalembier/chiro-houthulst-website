"use server";

import { refreshSite } from "~/server/cache";
import { changedMeanwhile, stillAt, type Version } from "~/server/concurrency";
import { and, asc, eq } from "drizzle-orm";
import { z } from "zod";
import {
  AFDELINGEN,
  AFDELING_EXTRAS,
  canSplit,
} from "~/features/age-groups/chiro";
import { requireAdminAuth, requireBeheerAccess } from "~/lib/auth";
import { db } from "~/server/db/db";
import { ageGroups } from "~/server/db/schema";

const grade = z.number().int().min(-2).max(12).nullable();

const ageGroupSchema = z
  .object({
    name: z.string().trim().min(1, "Geef een naam").max(100),
    color: z
      .string()
      .regex(/^#[0-9a-f]{6}$/i)
      .nullable(),
    gender: z.enum(["boys", "girls"]).nullable(),
    parentId: z.number().int().positive().nullable(),
    afdeling: z
      .enum([
        "ribbels",
        "speelclub",
        "rakwis",
        "titos",
        "ketis",
        "aspis",
        "andere",
      ])
      .nullable(),
    firstGrade: grade,
    lastGrade: grade,
    description: z
      .string()
      .trim()
      .max(2000)
      .nullable()
      .transform((v) => v || null),
    infoUrl: z
      .string()
      .trim()
      .max(2000)
      .nullable()
      .transform((v) => v || null)
      .refine((v) => v === null || /^https?:\/\/\S+/.test(v), "Ongeldige link"),
    photoUrl: z
      .string()
      .trim()
      .max(2000)
      .nullable()
      .transform((v) => v || null),
    badgeUrl: z
      .string()
      .trim()
      .max(2000)
      .nullable()
      .transform((v) => v || null),
    leidingPhotoUrl: z
      .string()
      .trim()
      .max(2000)
      .nullable()
      .transform((v) => v || null),
    mascotName: z
      .string()
      .trim()
      .max(100)
      .nullable()
      .transform((v) => v || null),
    mascotImageUrl: z
      .string()
      .trim()
      .max(2000)
      .nullable()
      .transform((v) => v || null),
    leaders: z
      .array(
        z.object({
          name: z.string().trim().min(1).max(100),
          phone: z
            .string()
            .trim()
            .max(20)
            .nullable()
            .transform((v) => v || null),
        }),
      )
      .max(20),
    active: z.boolean(),
    order: z.number().int().min(0).max(999),
  })
  .refine(
    (v) =>
      v.firstGrade === null ||
      v.lastGrade === null ||
      v.firstGrade <= v.lastGrade,
    {
      path: ["lastGrade"],
      message: "Het laatste leerjaar ligt voor het eerste",
    },
  );

export type AgeGroupInput = z.input<typeof ageGroupSchema>;

function revalidate() {
  refreshSite();
}

export async function saveAgeGroup(
  id: number | null,
  input: AgeGroupInput,
  /** The version the editor opened (see concurrency.ts). */
  version?: Version,
) {
  const access = await requireBeheerAccess();
  const parsed = ageGroupSchema.parse(input);
  // Adding (and removing) afdelingen is for beheerders only.
  if (id === null && !access.isAdmin) throw new Error("Not allowed");
  const own = id !== null && access.editableAfdelingIds.includes(id);
  if (!access.isAdmin && !own) throw new Error("Not allowed");
  // Leiding edits what their afdeling is like; its place in the Chiro
  // (name, school years, split, on/off) stays with the beheerders.
  const value = access.isAdmin
    ? parsed
    : {
        description: parsed.description,
        infoUrl: parsed.infoUrl,
        photoUrl: parsed.photoUrl,
        leidingPhotoUrl: parsed.leidingPhotoUrl,
        badgeUrl: parsed.badgeUrl,
        mascotName: parsed.mascotName,
        mascotImageUrl: parsed.mascotImageUrl,
        color: parsed.color,
      };
  const [row] =
    id === null
      ? await db.insert(ageGroups).values(parsed).returning()
      : await db
          .update(ageGroups)
          .set({ ...value, updatedAt: new Date() })
          .where(
            and(eq(ageGroups.id, id), stillAt(ageGroups.updatedAt, version)),
          )
          .returning();
  if (!row) changedMeanwhile();
  revalidate();
  return row;
}

/** On or off for this Chirojaar, e.g. when the Tito's split into Tippers and Toppers. */
export async function setAgeGroupActive(id: number, active: boolean) {
  await requireAdminAuth();
  const [row] = await db
    .update(ageGroups)
    .set({ active, updatedAt: new Date() })
    .where(eq(ageGroups.id, id))
    .returning();
  if (!row) throw new Error("Age group not found");
  revalidate();
  return row;
}

export async function deleteAgeGroup(id: number) {
  await requireAdminAuth();
  await db.transaction(async (tx) => {
    // A group's parts go with it; a deleted part leaves its parent running.
    const [row] = await tx
      .select()
      .from(ageGroups)
      .where(eq(ageGroups.id, id))
      .limit(1);
    await tx.delete(ageGroups).where(eq(ageGroups.parentId, id));
    await tx.delete(ageGroups).where(eq(ageGroups.id, id));
    if (row?.parentId) {
      const rest = await tx
        .select({ id: ageGroups.id })
        .from(ageGroups)
        .where(eq(ageGroups.parentId, row.parentId));
      if (rest.length === 0) {
        await tx
          .update(ageGroups)
          .set({ active: true })
          .where(eq(ageGroups.id, row.parentId));
      }
    }
  });
  revalidate();
}

/**
 * Runs a group as one this Chirojaar, or as its parts (Tito's, or Tippers
 * and Toppers). Never both at once.
 */
export async function setGroupSplit(id: number, split: boolean) {
  await requireAdminAuth();
  await db.transaction(async (tx) => {
    await tx
      .update(ageGroups)
      .set({ active: !split, updatedAt: new Date() })
      .where(eq(ageGroups.id, id));
    await tx
      .update(ageGroups)
      .set({ active: split, updatedAt: new Date() })
      .where(eq(ageGroups.parentId, id));
  });
  revalidate();
  return db.select().from(ageGroups);
}

/**
 * Makes a group splittable: adds the parts it can split into, with the
 * group's afdeling, school years and colour. They stay off until the group
 * is switched to "Gesplitst".
 */
export async function addGroupParts(
  parentId: number,
  parts: { name: string; gender: "boys" | "girls" | null }[],
) {
  await requireAdminAuth();
  const value = z
    .array(
      z.object({
        name: z.string().trim().min(1).max(100),
        gender: z.enum(["boys", "girls"]).nullable(),
      }),
    )
    .min(1)
    .max(6)
    .parse(parts);
  const [parent] = await db
    .select()
    .from(ageGroups)
    .where(eq(ageGroups.id, parentId))
    .limit(1);
  if (!parent || parent.parentId !== null)
    throw new Error("Not a top-level group");
  if (!canSplit(parent.afdeling)) throw new Error("Can't split this afdeling");
  const split = await db
    .select({ id: ageGroups.id, active: ageGroups.active })
    .from(ageGroups)
    .where(eq(ageGroups.parentId, parentId));
  const running = split.some((p) => p.active) && !parent.active;
  await db.insert(ageGroups).values(
    value.map((part) => ({
      name: part.name,
      gender: part.gender,
      parentId,
      afdeling: parent.afdeling,
      firstGrade: parent.firstGrade,
      lastGrade: parent.lastGrade,
      color: parent.color,
      badgeUrl: parent.badgeUrl,
      mascotName: parent.mascotName,
      active: running,
    })),
  );
  revalidate();
  return db.select().from(ageGroups);
}

/** Adds the Chirojeugd Vlaanderen afdelingen that don't exist yet (by name). */
export async function addStandardAgeGroups() {
  await requireAdminAuth();
  const existing = await db.select({ name: ageGroups.name }).from(ageGroups);
  const names = new Set(existing.map((g) => g.name.toLowerCase()));
  const rows = AFDELINGEN.filter(
    (a) => a.id !== "andere" && !names.has(a.name.toLowerCase()),
  ).map((a) => ({
    name: a.name,
    afdeling: a.id,
    color: a.color,
    firstGrade: a.firstGrade,
    lastGrade: a.lastGrade,
    badgeUrl: AFDELING_EXTRAS[a.id]?.badge ?? null,
    mascotName: AFDELING_EXTRAS[a.id]?.mascot ?? null,
  }));
  if (rows.length > 0) await db.insert(ageGroups).values(rows);
  revalidate();
  return db.select().from(ageGroups).orderBy(asc(ageGroups.id));
}
