import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import type { User } from "@clerk/nextjs/server";

export type AppRole = "leiding" | "admin";

export function getUserRole(user: User | null): AppRole | null {
  const role = user?.publicMetadata?.role;
  if (role === "leiding" || role === "admin") {
    return role;
  }
  return null;
}

export function hasLeidingRole(user: User | null): boolean {
  return getUserRole(user) === "leiding";
}

export function hasAdminRole(user: User | null): boolean {
  return getUserRole(user) === "admin";
}

export function hasLeidingOrAdminRole(user: User | null): boolean {
  return getUserRole(user) !== null;
}

/**
 * Beheer access (leiding or admin).
 * Unauthenticated → Clerk sign-in (return URL preserved by Clerk).
 * Authenticated without role → /unauthorized.
 */
export async function requireBeheerAccess() {
  const { userId } = await auth.protect({
    unauthenticatedUrl: "/sign-in",
  });

  const user = await currentUser();
  if (!user || !hasLeidingOrAdminRole(user)) {
    redirect("/unauthorized");
  }

  return { userId, user };
}

/** @deprecated Prefer requireBeheerAccess */
export const requireLeidingAuth = requireBeheerAccess;

/** Admin-only mutations / pages. */
export async function requireAdminAuth() {
  const { userId } = await auth.protect({
    unauthenticatedUrl: "/sign-in",
  });

  const user = await currentUser();
  if (!user || !hasAdminRole(user)) {
    redirect("/unauthorized");
  }

  return { userId, user };
}

export async function getLeidingUser() {
  const { userId } = await auth();
  if (!userId) return null;

  const user = await currentUser();
  if (!user || !hasLeidingOrAdminRole(user)) return null;

  return { userId, user };
}

export async function getAdminUser() {
  const { userId } = await auth();
  if (!userId) return null;

  const user = await currentUser();
  if (!user || !hasAdminRole(user)) return null;

  return { userId, user };
}
