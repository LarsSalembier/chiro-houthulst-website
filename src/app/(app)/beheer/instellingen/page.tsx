import { AdminHeader } from "~/components/admin/admin-header";
import { redirect } from "next/navigation";
import { getLeidingUser, hasAdminRole } from "~/lib/auth";
import { getAllMainLeaders, getAllVBs } from "~/app/contacts/actions";
import SettingsAdminClient from "./SettingsAdminClient";

export default async function SettingsAdminPage() {
  const session = await getLeidingUser();
  if (!session) redirect("/unauthorized");
  const canEdit = hasAdminRole(session.user);

  const [mainLeaders, vbs] = await Promise.all([
    getAllMainLeaders(),
    getAllVBs(),
  ]);

  return (
    <>
      <AdminHeader
        title="Contacten"
        description={
          canEdit
            ? "De telefoonnummers die op de website staan."
            : "De telefoonnummers op de website. Aanpassen kan alleen een beheerder."
        }
      />
      <SettingsAdminClient
        initialMainLeaders={mainLeaders}
        initialVBs={vbs}
        canEdit={canEdit}
      />
    </>
  );
}
