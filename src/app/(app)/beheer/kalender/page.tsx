import { AdminHeader } from "~/components/admin/admin-header";
import { redirect } from "next/navigation";
import { getLeidingUser, hasAdminRole } from "~/lib/auth";
import { getAllEvents } from "./actions";
import CalendarAdminClient from "./CalendarAdminClient";

export default async function CalendarAdminPage() {
  const session = await getLeidingUser();
  if (!session) redirect("/unauthorized");
  const canEdit = hasAdminRole(session.user);

  const events = await getAllEvents();

  return (
    <>
      <AdminHeader
        title="Kalender"
        description={
          canEdit
            ? "Activiteiten op de website toevoegen en aanpassen."
            : "De geplande activiteiten. Aanpassen kan alleen een beheerder."
        }
      />
      <CalendarAdminClient initialEvents={events} canEdit={canEdit} />
    </>
  );
}
