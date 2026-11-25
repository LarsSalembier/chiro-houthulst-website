"use server";

import { clerkClient } from "@clerk/nextjs/server";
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

