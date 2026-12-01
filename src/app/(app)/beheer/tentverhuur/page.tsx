import { AdminHeader } from "~/components/admin/admin-header";
import { redirect } from "next/navigation";
import { getLeidingUser, hasAdminRole } from "~/lib/auth";
import { getAllTentRentals, getAllTentRentalTerms } from "./actions";
import TentverhuurAdminClient from "./TentverhuurAdminClient";

export default async function TentverhuurAdminPage() {
  const session = await getLeidingUser();
  if (!session) redirect("/unauthorized");
  const canEdit = hasAdminRole(session.user);

  const [tentRentals, tentRentalTerms] = await Promise.all([
    getAllTentRentals(),
    getAllTentRentalTerms(),
  ]);

  return (
    <>
      <AdminHeader
        title="Tenten"
        description={
          canEdit
            ? "De tenten en huurvoorwaarden op de website."
            : "De tenten en huurvoorwaarden. Aanpassen kan alleen een beheerder."
        }
      />
      <TentverhuurAdminClient
        initialTentRentals={tentRentals}
        initialTentRentalTerms={tentRentalTerms}
        canEdit={canEdit}
      />
    </>
  );
}
