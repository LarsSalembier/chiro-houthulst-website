import { AdminHeader } from "~/components/admin/admin-header";
import { requireAdminAuth } from "~/lib/auth";
import { getAllUsers } from "../actions";
import AdminUserManagement from "../AdminUserManagement";

export default async function UserManagementPage() {
  await requireAdminAuth();
  const users = await getAllUsers();

  return (
    <>
      <AdminHeader
        title="Gebruikers"
        description={`${users.length} accounts. Geef leiding toegang en duid beheerders aan.`}
      />
      <AdminUserManagement users={users} />
    </>
  );
}
