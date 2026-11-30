import { redirect } from "next/navigation";
import { getLeidingUser, hasAdminRole } from "~/lib/auth";
import { getAllEvents } from "./actions";
import CalendarAdminClient from "./CalendarAdminClient";
import BreadcrumbsWrapper from "~/components/ui/breadcrumbs-wrapper";

export default async function CalendarAdminPage() {
  const session = await getLeidingUser();
  if (!session) redirect("/unauthorized");
  const canEdit = hasAdminRole(session.user);

  const events = await getAllEvents();

  const breadcrumbItems = [
    { href: "/beheer", label: "Beheer" },
    { label: "Kalender" },
  ];

  return (
    <>
      <BreadcrumbsWrapper items={breadcrumbItems} />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-bold">Kalender</h1>
          <p className="text-gray-600">
            {canEdit
              ? "Beheer alle evenementen en activiteiten van de Chiro."
              : "Overzicht van evenementen (alleen lezen)."}
          </p>
        </div>

        <CalendarAdminClient initialEvents={events} canEdit={canEdit} />
      </div>
    </>
  );
}
