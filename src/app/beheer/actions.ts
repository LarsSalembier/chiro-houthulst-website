"use server";

import { clerkClient } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdminAuth } from "~/lib/auth";

export interface UserWithRole {
  id: string;
  firstName: string | null;
  lastName: string | null;
  emailAddresses: Array<{
    emailAddress: string;
  }>;
  publicMetadata: {
    role?: string;
  };
  createdAt: Date;
}

export async function getAllUsers(): Promise<UserWithRole[]> {
  await requireAdminAuth();

  try {
    const client = await clerkClient();

    const users = await client.users.getUserList({
      limit: 100,
      orderBy: "-created_at",
    });

    return users.data.map((user) => ({
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      emailAddresses: user.emailAddresses.map((email) => ({
        emailAddress: email.emailAddress,
      })),
      publicMetadata: {
        role: (user.publicMetadata as { role?: string })?.role,
      },
      createdAt: new Date(user.createdAt),
    }));
  } catch (error) {
    console.error("Error fetching users:", error);
    throw new Error("Failed to fetch users");
  }
}

export async function updateUserRole(
  userId: string,
  role: "leiding" | "admin" | null,
) {
  await requireAdminAuth();

  try {
    const client = await clerkClient();
    await client.users.updateUser(userId, {
      publicMetadata: {
        role: role,
      },
    });

    revalidatePath("/beheer/users");
    return { success: true };
  } catch (error) {
    console.error("Error updating user role:", error);
    throw new Error("Failed to update user role");
  }
}

export async function canRemoveSelfAsAdmin(): Promise<boolean> {
  await requireAdminAuth();

  try {
    const client = await clerkClient();
    const users = await client.users.getUserList({
      limit: 100,
    });

    const adminUsers = users.data.filter(
      (u) => (u.publicMetadata as { role?: string })?.role === "admin",
    );

    return adminUsers.length > 1;
  } catch (error) {
    console.error("Error checking admin count:", error);
    return false;
  }
}

export async function removeSelfAsAdmin() {
  const { user } = await requireAdminAuth();

  const canRemove = await canRemoveSelfAsAdmin();
  if (!canRemove) {
    throw new Error(
      "Cannot remove yourself as admin - you are the last admin user",
    );
  }

  try {
    const client = await clerkClient();
    await client.users.updateUser(user.id, {
      publicMetadata: {
        role: null,
      },
    });

    revalidatePath("/beheer/users");
    return { success: true };
  } catch (error) {
    console.error("Error removing self as admin:", error);
    throw new Error("Failed to remove yourself as admin");
  }
}

export async function removeSelfAsAdminAction() {
  "use server";

  try {
    await removeSelfAsAdmin();
    redirect("/beheer");
  } catch (error) {
    console.error("Error in removeSelfAsAdminAction:", error);
    throw error;
  }
}
