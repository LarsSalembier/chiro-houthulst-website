import { redirect } from "next/navigation";
import { getLeidingUser, hasAdminRole } from "~/lib/auth";
import { getAllMainLeaders, getAllVBs } from "~/app/contacts/actions";
import SettingsAdminClient from "./SettingsAdminClient";
import BreadcrumbsWrapper from "~/components/ui/breadcrumbs-wrapper";

export default async function SettingsAdminPage() {
  const session = await getLeidingUser();
  if (!session) redirect("/unauthorized");
  const canEdit = hasAdminRole(session.user);

  const [mainLeaders, vbs] = await Promise.all([
    getAllMainLeaders(),
    getAllVBs(),
  ]);

  const breadcrumbItems = [
    { href: "/beheer", label: "Beheer" },
    { label: "Instellingen" },
  ];

  return (
    <>
      <BreadcrumbsWrapper items={breadcrumbItems} />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-bold">Instellingen</h1>
          <p className="text-gray-600">
            {canEdit
              ? "Beheer contactgegevens van hoofdleiding en VB's."
              : "Contactgegevens van hoofdleiding en VB's (alleen lezen)."}
          </p>
        </div>

        <SettingsAdminClient
          initialMainLeaders={mainLeaders}
          initialVBs={vbs}
          canEdit={canEdit}
        />
      </div>
    </>
  );
}
