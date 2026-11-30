import { redirect } from "next/navigation";
import { getLeidingUser, hasAdminRole } from "~/lib/auth";
import { getAllTentRentals, getAllTentRentalTerms } from "./actions";
import TentverhuurAdminClient from "./TentverhuurAdminClient";
import BreadcrumbsWrapper from "~/components/ui/breadcrumbs-wrapper";

export default async function TentverhuurAdminPage() {
  const session = await getLeidingUser();
  if (!session) redirect("/unauthorized");
  const canEdit = hasAdminRole(session.user);

  const [tentRentals, tentRentalTerms] = await Promise.all([
    getAllTentRentals(),
    getAllTentRentalTerms(),
  ]);

  const breadcrumbItems = [
    { href: "/beheer", label: "Beheer" },
    { label: "Tentverhuur" },
  ];

  return (
    <>
      <BreadcrumbsWrapper items={breadcrumbItems} />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-bold">Tentverhuur</h1>
          <p className="text-gray-600">
            {canEdit
              ? "Beheer de catalogus van beschikbare tenten voor verhuur."
              : "Overzicht van de tentencatalogus (alleen lezen)."}
          </p>
        </div>

        <TentverhuurAdminClient
          initialTentRentals={tentRentals}
          initialTentRentalTerms={tentRentalTerms}
          canEdit={canEdit}
        />
      </div>
    </>
  );
}
