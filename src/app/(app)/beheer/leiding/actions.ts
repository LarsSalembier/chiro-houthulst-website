"use server";

import { refreshSite } from "~/server/cache";
import { changedMeanwhile, stillAt, type Version } from "~/server/concurrency";
import { clerkClient } from "@clerk/nextjs/server";
import { and, eq, inArray, ne } from "drizzle-orm";
import { z } from "zod";
import {
  requireAdminAuth,
  requireBeheerAccess,
  requireSiteAdmin,
} from "~/lib/auth";
import { db } from "~/server/db/db";
import { accounts, people, personAgeGroups } from "~/server/db/schema";

const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullable()
    .transform((v) => v || null);

const contactShape = {
  name: z.string().trim().min(1, "Geef een naam").max(100),
  phone: optional(30),
  email: optional(255).refine(
    (v) => v === null || z.email().safeParse(v).success,
    "Ongeldig e-mailadres",
  ),
  photoUrl: optional(2000),
  note: optional(255),
};

const year = z.number().int().min(1950).max(2100).nullable();

/** The kaartje: shown with the afdeling on the website. */
const profileShape = {
  birthYear: year,
  chiroSince: year,
  study: optional(255),
  favoriteAdventure: optional(255),
  favoriteSong: optional(255),
  funFact: optional(1000),
};

const ownProfileSchema = z.object({ ...contactShape, ...profileShape });

const personSchema = z.object({
  ...contactShape,
  ...profileShape,
  role: z.enum(["hoofdleiding", "vb", "leiding"]).nullable(),
  roleSince: year,
  isAdmin: z.boolean(),
  canEditAfdeling: z.boolean(),
  canManageCalendar: z.boolean(),
  canManageRentals: z.boolean(),
  active: z.boolean(),
  afdelingIds: z.array(z.number().int().positive()).max(20),
});

export type PersonInput = z.input<typeof personSchema>;
export type ProfileInput = z.input<typeof ownProfileSchema>;

function revalidate() {
  refreshSite();
}

const isAdminPerson = (p: {
  role: string | null;
  isAdmin: boolean;
  active: boolean;
}) => p.active && (p.role === "hoofdleiding" || p.role === "vb" || p.isAdmin);

/**
 * The websitebeheerder's accounts are off limits: hidden from beheerders,
 * and only a websitebeheerder can change them.
 */
async function assertMayChangeAccount(
  access: { isSiteAdmin: boolean },
  clerkUserId: string,
) {
  if (access.isSiteAdmin) return;
  const [account] = await db
    .select({ isSiteAdmin: accounts.isSiteAdmin })
    .from(accounts)
    .where(eq(accounts.clerkUserId, clerkUserId))
    .limit(1);
  if (!account || account.isSiteAdmin) throw new Error("Not allowed");
}

/**
 * The Chiro must always keep a beheerder of its own (hoofdleiding, VB or a
 * person made beheerder): the websitebeheerder doesn't count, since they
 * are not part of the Chiro. Only the websitebeheerder may override this.
 */
async function assertAdminsRemain(
  access: { isSiteAdmin: boolean },
  changedPersonId: number,
  next: { role: string | null; isAdmin: boolean; active: boolean } | null,
) {
  if (access.isSiteAdmin || (next && isAdminPerson(next))) return;
  const others = (
    await db.select().from(people).where(ne(people.id, changedPersonId))
  ).filter(isAdminPerson);
  if (others.length === 0) {
    throw new Error("Er moet altijd minstens één beheerder zijn.");
  }
}

export async function savePerson(
  id: number | null,
  input: PersonInput,
  /** The version the editor opened (see concurrency.ts). */
  version?: Version,
) {
  const access = await requireAdminAuth();
  const { afdelingIds, ...value } = personSchema.parse(input);
  if (id !== null) await assertAdminsRemain(access, id, value);
  const row = await db.transaction(async (tx) => {
    const [saved] =
      id === null
        ? await tx.insert(people).values(value).returning()
        : await tx
            .update(people)
            .set({ ...value, updatedAt: new Date() })
            .where(and(eq(people.id, id), stillAt(people.updatedAt, version)))
            .returning();
    if (!saved) changedMeanwhile();
    await tx
      .delete(personAgeGroups)
      .where(eq(personAgeGroups.personId, saved.id));
    if (afdelingIds.length > 0) {
      await tx.insert(personAgeGroups).values(
        [...new Set(afdelingIds)].map((ageGroupId) => ({
          personId: saved.id,
          ageGroupId,
        })),
      );
    }
    return saved;
  });
  revalidate();
  return { ...row, afdelingIds };
}

export async function deletePerson(id: number) {
  const access = await requireAdminAuth();
  await assertAdminsRemain(access, id, null);
  await db.transaction(async (tx) => {
    await tx
      .update(accounts)
      .set({ personId: null, status: "pending" })
      .where(eq(accounts.personId, id));
    await tx.delete(people).where(eq(people.id, id));
  });
  revalidate();
}

/** Ties a login to a person (after the hoofdleiding checked who it is). */
export async function linkAccount(clerkUserId: string, personId: number) {
  const access = await requireAdminAuth();
  await assertMayChangeAccount(access, clerkUserId);
  await db
    .update(accounts)
    .set({ personId, status: "linked" })
    .where(eq(accounts.clerkUserId, clerkUserId));
  revalidate();
}

/** A new person from a login that has no person yet. */
export async function createPersonFromAccount(
  clerkUserId: string,
  role: "hoofdleiding" | "vb" | "leiding" | null,
) {
  const access = await requireAdminAuth();
  await assertMayChangeAccount(access, clerkUserId);
  const [account] = await db
    .select()
    .from(accounts)
    .where(eq(accounts.clerkUserId, clerkUserId))
    .limit(1);
  if (!account) throw new Error("Account not found");
  const [person] = await db
    .insert(people)
    .values({
      name: account.name ?? account.email ?? "Nieuwe leiding",
      email: account.email,
      photoUrl: account.imageUrl,
      role,
    })
    .returning();
  await db
    .update(accounts)
    .set({ personId: person!.id, status: "linked" })
    .where(eq(accounts.clerkUserId, clerkUserId));
  revalidate();
  return person!;
}

export async function unlinkAccount(clerkUserId: string) {
  const access = await requireAdminAuth();
  if (access.userId === clerkUserId && !access.isSiteAdmin) {
    throw new Error("Je kan je eigen account niet loskoppelen.");
  }
  await assertMayChangeAccount(access, clerkUserId);
  await db
    .update(accounts)
    .set({ personId: null, status: "pending" })
    .where(eq(accounts.clerkUserId, clerkUserId));
  revalidate();
}

/** Not Chiro: keeps the account out of beheer (it can't do anything). */
export async function ignoreAccount(clerkUserId: string) {
  const access = await requireAdminAuth();
  if (access.userId === clerkUserId) throw new Error("Niet jezelf");
  await assertMayChangeAccount(access, clerkUserId);
  await db
    .update(accounts)
    .set({ personId: null, status: "ignored" })
    .where(eq(accounts.clerkUserId, clerkUserId));
  revalidate();
}

/** Removes the login entirely (Clerk and here). They can register again. */
export async function deleteAccount(clerkUserId: string) {
  const access = await requireAdminAuth();
  if (access.userId === clerkUserId) throw new Error("Niet jezelf");
  await assertMayChangeAccount(access, clerkUserId);
  const client = await clerkClient();
  try {
    await client.users.deleteUser(clerkUserId);
  } catch (error) {
    console.error("Deleting Clerk user failed (maybe already gone):", error);
  }
  await db.delete(accounts).where(eq(accounts.clerkUserId, clerkUserId));
  revalidate();
}

/** The website's maintainer(s): everything, without being in the Chiro. */
export async function setSiteAdmin(clerkUserId: string, on: boolean) {
  const access = await requireSiteAdmin();
  if (!on) {
    const admins = await db
      .select({ id: accounts.clerkUserId })
      .from(accounts)
      .where(
        and(
          eq(accounts.isSiteAdmin, true),
          ne(accounts.clerkUserId, clerkUserId),
        ),
      );
    if (admins.length === 0)
      throw new Error("Er moet een websitebeheerder blijven.");
  }
  await db
    .update(accounts)
    .set({ isSiteAdmin: on, ...(on ? { status: "linked" as const } : {}) })
    .where(eq(accounts.clerkUserId, clerkUserId));
  // Becoming site admin the first time also makes the current one explicit.
  if (on && !access.account.isSiteAdmin) {
    await db
      .update(accounts)
      .set({ isSiteAdmin: true })
      .where(eq(accounts.clerkUserId, access.userId));
  }
  revalidate();
}

/** Everyone keeps their own contact details and photo up to date. */
export async function saveOwnProfile(input: ProfileInput) {
  const access = await requireBeheerAccess();
  if (!access.person) throw new Error("No person linked");
  const value = ownProfileSchema.parse(input);
  await db
    .update(people)
    .set({ ...value, updatedAt: new Date() })
    .where(eq(people.id, access.person.id));
  revalidate();
}

/** Which accounts belong to which people (for the leiding page). */
export async function accountsForPeople(ids: number[]) {
  const access = await requireAdminAuth();
  if (ids.length === 0) return [];
  const rows = await db
    .select()
    .from(accounts)
    .where(inArray(accounts.personId, ids));
  return rows.filter((a) => access.isSiteAdmin || !a.isSiteAdmin);
}
