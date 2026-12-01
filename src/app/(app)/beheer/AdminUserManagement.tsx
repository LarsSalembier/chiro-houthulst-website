"use client";

import { errorToast } from "~/lib/error-toast";
import { AdminSectionHeader } from "~/components/admin/admin-header";
import { useState } from "react";
import { Copy } from "lucide-react";
import { Button, toast } from "@heroui/react";
import type { UserWithRole } from "./actions";
import { updateUserRole } from "./actions";

interface AdminUserManagementProps {
  users: UserWithRole[];
}

/** No one can be added from here: people register first, then get a role. */
function InviteEmptyState({ message }: { message: string }) {
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/sign-up`);
      toast.success("Registratielink gekopieerd", {
        description: "Stuur hem door; daarna kan je hier een rol toekennen.",
      });
    } catch {
      errorToast("Kopiëren mislukt", copyLink);
    }
  };

  return (
    <div className="border-ink/10 flex flex-col items-start gap-4 border-y py-8">
      <p className="text-ink-soft">{message}</p>
      <Button variant="secondary" onPress={() => void copyLink()}>
        <Copy className="size-4" aria-hidden="true" />
        Registratielink kopiëren
      </Button>
    </div>
  );
}

export default function AdminUserManagement({
  users,
}: AdminUserManagementProps) {
  const [updatingUsers, setUpdatingUsers] = useState<Set<string>>(new Set());

  // Check if there's only one admin
  const isLastAdmin =
    users.filter((u) => u.publicMetadata.role === "admin").length === 1;

  const handleRoleChange = async (
    userId: string,
    newRole: "leiding" | "admin" | null,
  ) => {
    setUpdatingUsers((prev) => new Set(prev).add(userId));

    try {
      await updateUserRole(userId, newRole);
      toast.success("Succes", {
        description: "Rol succesvol bijgewerkt",
      });
    } catch (error) {
      console.error("Error updating role:", error);
      errorToast("Fout bij het bijwerken van de rol", () =>
        handleRoleChange(userId, newRole),
      );
    } finally {
      setUpdatingUsers((prev) => {
        const newSet = new Set(prev);
        newSet.delete(userId);
        return newSet;
      });
    }
  };

  const byName = (a: UserWithRole, b: UserWithRole) =>
    displayName(a).localeCompare(displayName(b));
  const adminUsers = users
    .filter((u) => u.publicMetadata.role === "admin")
    .sort(byName);
  const leidingUsers = users
    .filter((u) => u.publicMetadata.role === "leiding")
    .sort(byName);
  const otherUsers = users
    .filter((u) => !u.publicMetadata.role)
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());

  const busy = (user: UserWithRole) => updatingUsers.has(user.id);

  return (
    <div>
      <AdminSectionHeader title="Beheerders" />
      <p className="text-ink-soft -mt-2 mb-4">
        Kunnen alles aanpassen, ook gebruikers en rollen.
      </p>
      <UserRows
        users={adminUsers}
        empty={<InviteEmptyState message="Er zijn nog geen beheerders." />}
        actions={(user) => (
          <Button
            variant="ghost"
            size="sm"
            isDisabled={busy(user)}
            onPress={() => {
              if (isLastAdmin) {
                toast.danger("Je bent de laatste beheerder", {
                  description:
                    "Er moet altijd minstens één beheerder zijn. Duid eerst iemand anders aan.",
                });
                return;
              }
              void handleRoleChange(user.id, "leiding");
            }}
          >
            Maak gewone leiding
          </Button>
        )}
      />

      <AdminSectionHeader title="Leiding" />
      <p className="text-ink-soft -mt-2 mb-4">
        Kunnen alles bekijken, maar niets aanpassen.
      </p>
      <UserRows
        users={leidingUsers}
        empty={
          <InviteEmptyState message="Er heeft nog geen leiding een account." />
        }
        actions={(user) => (
          <>
            <Button
              variant="ghost"
              size="sm"
              isDisabled={busy(user)}
              onPress={() => void handleRoleChange(user.id, null)}
            >
              Toegang intrekken
            </Button>
            <Button
              variant="secondary"
              size="sm"
              isDisabled={busy(user)}
              onPress={() => void handleRoleChange(user.id, "admin")}
            >
              Maak beheerder
            </Button>
          </>
        )}
      />

      <AdminSectionHeader title="Zonder toegang" />
      <p className="text-ink-soft -mt-2 mb-4">
        Hebben een account, maar zien de beheerpagina&apos;s niet.
      </p>
      <UserRows
        users={otherUsers}
        empty={
          <InviteEmptyState message="Er zijn geen accounts zonder toegang." />
        }
        actions={(user) => (
          <Button
            variant="secondary"
            size="sm"
            isDisabled={busy(user)}
            onPress={() => void handleRoleChange(user.id, "leiding")}
          >
            Toegang geven als leiding
          </Button>
        )}
      />
    </div>
  );
}

function displayName(user: UserWithRole) {
  const name = [user.firstName, user.lastName].filter(Boolean).join(" ");
  return name || "Naam onbekend";
}

function UserRows({
  users,
  empty,
  actions,
}: {
  users: UserWithRole[];
  empty: React.ReactNode;
  actions: (user: UserWithRole) => React.ReactNode;
}) {
  if (users.length === 0) return <>{empty}</>;
  return (
    <ul className="divide-ink/10 border-ink/10 divide-y border-y">
      {users.map((user) => (
        <li
          key={user.id}
          className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <p className="font-medium">{displayName(user)}</p>
            <p className="text-ink-soft mt-1 text-sm">
              {user.emailAddresses[0]?.emailAddress ?? "Geen e-mailadres"}
            </p>
            <p className="text-ink-soft text-sm">
              Account sinds {user.createdAt.toLocaleDateString("nl-BE")}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {actions(user)}
          </div>
        </li>
      ))}
    </ul>
  );
}
