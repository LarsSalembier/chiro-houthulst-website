import { notFound } from "next/navigation";
import { AdminHeader } from "~/components/admin/admin-header";
import { requireBeheerAccess } from "~/lib/auth";
import { SeedForm } from "./SeedForm";

export const metadata = { title: "Onderhoud" };

/** Not in the navigation: only the websitebeheerder finds and opens it. */
export default async function MaintenancePage() {
  const access = await requireBeheerAccess();
  if (!access.account.isSiteAdmin) notFound();
  return (
    <>
      <AdminHeader
        title="Onderhoud"
        description="Enkel voor de websitebeheerder."
      />
      <SeedForm />
    </>
  );
}
