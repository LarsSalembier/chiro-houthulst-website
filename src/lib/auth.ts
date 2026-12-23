import "server-only";

import { auth, currentUser } from "@clerk/nextjs/server";
import { eq, inArray } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { ActionError } from "~/lib/action-error";
import { db } from "~/server/db/db";
import {
  accounts,
  ageGroups,
  people,
  personAgeGroups,
  type Account,
  type Person,
} from "~/server/db/schema";

/**
 * Who is signed in and what they may do. A login (Clerk) is an account;
 * the hoofdleiding links it to a person, and the person's function and
 * rights decide the rest:
 * - hoofdleiding and VB are beheerder (everything), and can make others so
 * - leiding can edit their own afdeling, unless that was taken away
 * - anyone can get the calendar or the rentals on top
 * - the website's maintainer (site admin) can do everything, without being
 *   in the Chiro
 * Roles from before this model (Clerk metadata "admin"/"leiding") still
 * count until the account is linked, so nobody is locked out.
 */
export type Access = {
  userId: string;
  account: Account;
  person: Person | null;
  /** Afdelingen the person leads. */
  afdelingIds: number[];
  isSiteAdmin: boolean;
  isAdmin: boolean;
  canCalendar: boolean;
  canRentals: boolean;
  /** Afdelingen they may edit (their own, unless taken away). */
  editableAfdelingIds: number[];
  /** May open websitebeheer at all. */
  canView: boolean;
  /** Can change anything (to show edit buttons). */
  canEditSomething: boolean;
};

type LegacyRole = "admin" | "leiding" | null;

function legacyRole(metadata: unknown): LegacyRole {
  const role = (metadata as { role?: unknown } | undefined)?.role;
  return role === "admin" || role === "leiding" ? role : null;
}

export const getAccess = cache(async (): Promise<Access | null> => {
  const { userId } = await auth();
  if (!userId) return null;
  const user = await currentUser();
  if (!user) return null;

  const email = user.primaryEmailAddress?.emailAddress ?? null;
  const name =
    [user.firstName, user.lastName].filter(Boolean).join(" ") || email || null;
  const legacy = legacyRole(user.publicMetadata);

  // Remember every login, so the hoofdleiding sees who is waiting.
  const [account] = await db
    .insert(accounts)
    .values({
      clerkUserId: userId,
      name,
      email,
      imageUrl: user.hasImage ? user.imageUrl : null,
      lastSeenAt: new Date(),
    })
    .onConflictDoUpdate({
      target: accounts.clerkUserId,
      set: {
        name,
        email,
        imageUrl: user.hasImage ? user.imageUrl : null,
        lastSeenAt: new Date(),
      },
    })
    .returning();
  if (!account) return null;

  let person: Person | null = null;
  let afdelingIds: number[] = [];
  if (account.personId && account.status === "linked") {
    [person = null] = await db
      .select()
      .from(people)
      .where(eq(people.id, account.personId))
      .limit(1);
    if (person) {
      afdelingIds = (
        await db
          .select({ id: personAgeGroups.ageGroupId })
          .from(personAgeGroups)
          .where(eq(personAgeGroups.personId, person.id))
      ).map((r) => r.id);
    }
  }

  // Until someone is marked as site admin, earlier admins act as one.
  const anySiteAdmin =
    account.isSiteAdmin ||
    (
      await db
        .select({ id: accounts.clerkUserId })
        .from(accounts)
        .where(eq(accounts.isSiteAdmin, true))
        .limit(1)
    ).length > 0;
  const isSiteAdmin =
    account.isSiteAdmin || (!anySiteAdmin && legacy === "admin");

  const active = person?.active ?? false;
  const isAdmin =
    isSiteAdmin ||
    (active &&
      (person!.role === "hoofdleiding" ||
        person!.role === "vb" ||
        person!.isAdmin)) ||
    (!person && legacy === "admin" && account.status !== "ignored");
  // Leiding of a part (Kwiks) is also leiding of the whole (Rakwi's), so
  // they can edit that too, and its activities.
  let editableAfdelingIds: number[] = [];
  if (active && person!.canEditAfdeling && afdelingIds.length > 0) {
    const parents = await db
      .select({ parentId: ageGroups.parentId })
      .from(ageGroups)
      .where(inArray(ageGroups.id, afdelingIds));
    editableAfdelingIds = [
      ...new Set([
        ...afdelingIds,
        ...parents.flatMap((g) => (g.parentId ? [g.parentId] : [])),
      ]),
    ];
  }
  const canCalendar = isAdmin || (active && person!.canManageCalendar);
  const canRentals = isAdmin || (active && person!.canManageRentals);
  const canView =
    isAdmin ||
    active ||
    (!person && legacy !== null && account.status !== "ignored");

  return {
    userId,
    account,
    person,
    afdelingIds,
    isSiteAdmin,
    isAdmin,
    canCalendar,
    canRentals,
    editableAfdelingIds,
    canView,
    canEditSomething:
      isAdmin || canCalendar || canRentals || editableAfdelingIds.length > 0,
  };
});

/**
 * In a Server Action (a save) rather than a page: Next.js sends those with
 * a `Next-Action` header.
 */
async function inServerAction() {
  return (await headers()).has("next-action");
}

/**
 * Not allowed. On a page: to sign-in or the "no access" page. In a save:
 * an error the editor understands, because a redirect would throw away
 * what someone was typing (see errorToast).
 */
async function deny(
  kind: "signed-out" | "forbidden",
  page: () => never,
): Promise<never> {
  if (await inServerAction()) throw new ActionError(kind);
  page();
}

/**
 * Websitebeheer access. Signed out → sign-in. Signed in but not (yet)
 * linked → a page that says the hoofdleiding still has to confirm.
 */
export async function requireBeheerAccess() {
  // Signed out: to sign-in, and back to this page afterwards (also after
  // Google, Apple or Facebook).
  const session = await auth();
  if (!session.userId) {
    return deny("signed-out", () => session.redirectToSignIn());
  }
  const access = await getAccess();
  if (!access?.canView) {
    return deny("forbidden", () => redirect("/unauthorized"));
  }
  return access;
}

/** @deprecated Prefer requireBeheerAccess */
export const requireLeidingAuth = requireBeheerAccess;

/** Beheerder only (settings, people, groups…). */
export async function requireAdminAuth() {
  const access = await requireBeheerAccess();
  if (!access.isAdmin) {
    return deny("forbidden", () => redirect("/unauthorized?reden=beheerder"));
  }
  return access;
}

/** A specific right: the calendar or the rentals. */
export async function requireCapability(capability: "calendar" | "rentals") {
  const access = await requireBeheerAccess();
  const ok = capability === "calendar" ? access.canCalendar : access.canRentals;
  if (!ok) {
    return deny("forbidden", () => redirect("/unauthorized?reden=beheerder"));
  }
  return access;
}

/** For pages: the access, or null when this person can't open beheer. */
export async function getLeidingUser() {
  const access = await getAccess();
  return access?.canView ? access : null;
}

/** Site admin only (who is site admin, removing accounts). */
export async function requireSiteAdmin() {
  const access = await requireBeheerAccess();
  if (!access.isSiteAdmin) redirect("/unauthorized?reden=beheerder");
  return access;
}
