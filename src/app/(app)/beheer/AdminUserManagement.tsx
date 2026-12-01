"use client";

import { errorToast } from "~/lib/error-toast";
import { useState } from "react";
import { Copy } from "lucide-react";
import { Button, Card, toast } from "@heroui/react";
import { User, Mail, Shield, UserCheck } from "lucide-react";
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
    <div className="flex flex-col items-start gap-4 px-1 py-6">
      <p className="text-gray-600">{message}</p>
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

  const getRoleIcon = (role?: string) => {
    switch (role) {
      case "admin":
        return <Shield className="h-4 w-4 text-red-600" />;
      case "leiding":
        return <UserCheck className="h-4 w-4 text-blue-600" />;
      default:
        return <User className="h-4 w-4 text-gray-500" />;
    }
  };

  // Sort users into categories
  const adminUsers = users
    .filter((u) => u.publicMetadata.role === "admin")
    .sort((a, b) =>
      `${a.firstName} ${a.lastName}`.localeCompare(
        `${b.firstName} ${b.lastName}`,
      ),
    );
  const leidingUsers = users
    .filter((u) => u.publicMetadata.role === "leiding")
    .sort((a, b) =>
      `${a.firstName} ${a.lastName}`.localeCompare(
        `${b.firstName} ${b.lastName}`,
      ),
    );
  const otherUsers = users
    .filter((u) => !u.publicMetadata.role)
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());

  return (
    <div className="space-y-6">
      {/* Admins Section */}
      <Card>
        <Card.Header className="pb-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-red-100 p-3">
              <Shield className="h-8 w-8 text-red-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold">Beheerders</h2>
              <p className="text-sm text-gray-600">
                Beheerders kunnen gebruikers, kalender, tentverhuur en
                contactgegevens beheren.
              </p>
            </div>
          </div>
        </Card.Header>
        <Card.Content className="pt-0">
          <div className="space-y-2">
            {adminUsers.map((user) => (
              <div
                key={user.id}
                className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-gray-50"
              >
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-3">
                    {getRoleIcon(user.publicMetadata.role)}
                    <div>
                      <p className="font-medium">
                        {user.firstName} {user.lastName}
                      </p>
                      <div className="flex flex-col gap-1 text-sm text-gray-600 sm:flex-row sm:items-center sm:gap-4">
                        <span className="flex items-center gap-2">
                          <Mail className="h-3 w-3" />
                          {user.emailAddresses[0]?.emailAddress}
                        </span>
                        <span>
                          Lid sinds {user.createdAt.toLocaleDateString("nl-BE")}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Button
                    variant="danger"
                    size="sm"
                    isDisabled={updatingUsers.has(user.id)}
                    onPress={() => {
                      if (isLastAdmin) {
                        toast.danger("Je bent de laatste beheerder", {
                          description:
                            "Je kunt de laatste beheerder niet verwijderen omdat er altijd minimaal één beheerder moet zijn.",
                        });
                        return;
                      }
                      void handleRoleChange(user.id, null);
                    }}
                  >
                    Verwijder als beheerder
                  </Button>
                </div>
              </div>
            ))}
            {adminUsers.length === 0 && (
              <InviteEmptyState message="Er zijn nog geen beheerders." />
            )}
          </div>
        </Card.Content>
      </Card>

      {/* Leiding Section */}
      <Card>
        <Card.Header className="pb-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-3">
              <UserCheck className="h-8 w-8 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold">Leiding</h2>
              <p className="text-sm text-gray-600">
                Leiding kan kalender, tentverhuur en contactgegevens bekijken
                (alleen lezen).
              </p>
            </div>
          </div>
        </Card.Header>
        <Card.Content className="pt-0">
          <div className="space-y-2">
            {leidingUsers.map((user) => (
              <div
                key={user.id}
                className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-gray-50"
              >
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-3">
                    {getRoleIcon(user.publicMetadata.role)}
                    <div>
                      <p className="font-medium">
                        {user.firstName} {user.lastName}
                      </p>
                      <div className="flex flex-col gap-1 text-sm text-gray-600 sm:flex-row sm:items-center sm:gap-4">
                        <span className="flex items-center gap-2">
                          <Mail className="h-3 w-3" />
                          {user.emailAddresses[0]?.emailAddress}
                        </span>
                        <span>
                          Lid sinds {user.createdAt.toLocaleDateString("nl-BE")}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Button
                    variant="danger"
                    size="sm"
                    isDisabled={updatingUsers.has(user.id)}
                    onPress={() => void handleRoleChange(user.id, null)}
                  >
                    Verwijder als leiding
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    isDisabled={updatingUsers.has(user.id)}
                    onPress={() => void handleRoleChange(user.id, "admin")}
                  >
                    Maak beheerder
                  </Button>
                </div>
              </div>
            ))}
            {leidingUsers.length === 0 && (
              <InviteEmptyState message="Er heeft nog geen leiding een account." />
            )}
          </div>
        </Card.Content>
      </Card>

      {/* Other Users Section */}
      <Card>
        <Card.Header className="pb-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-gray-100 p-3">
              <User className="h-8 w-8 text-gray-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold">Overige gebruikers</h2>
              <p className="text-sm text-gray-600">
                Gebruikers zonder rol hebben geen toegang tot Beheer.
              </p>
            </div>
          </div>
        </Card.Header>
        <Card.Content className="pt-0">
          <div className="space-y-2">
            {otherUsers.map((user) => (
              <div
                key={user.id}
                className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-gray-50"
              >
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-3">
                    {getRoleIcon(user.publicMetadata.role)}
                    <div>
                      <p className="font-medium">
                        {user.firstName} {user.lastName}
                      </p>
                      <div className="flex flex-col gap-1 text-sm text-gray-600 sm:flex-row sm:items-center sm:gap-4">
                        <span className="flex items-center gap-2">
                          <Mail className="h-3 w-3" />
                          {user.emailAddresses[0]?.emailAddress}
                        </span>
                        <span>
                          Lid sinds {user.createdAt.toLocaleDateString("nl-BE")}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Button
                    variant="secondary"
                    size="sm"
                    isDisabled={updatingUsers.has(user.id)}
                    onPress={() => void handleRoleChange(user.id, "leiding")}
                  >
                    Maak leiding
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    isDisabled={updatingUsers.has(user.id)}
                    onPress={() => void handleRoleChange(user.id, "admin")}
                  >
                    Maak beheerder
                  </Button>
                </div>
              </div>
            ))}
            {otherUsers.length === 0 && (
              <InviteEmptyState message="Er zijn geen gebruikers zonder rol." />
            )}
          </div>
        </Card.Content>
      </Card>
    </div>
  );
}
