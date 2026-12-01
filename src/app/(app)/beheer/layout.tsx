import { AdminNav } from "~/components/admin/admin-nav";
import { hasAdminRole, requireBeheerAccess } from "~/lib/auth";

export default async function BeheerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = await requireBeheerAccess();

  return (
    <>
      <AdminNav isAdmin={hasAdminRole(user)} />
      {children}
    </>
  );
}
