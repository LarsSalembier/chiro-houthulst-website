import { redirect } from "next/navigation";
import { AdminHeader } from "~/components/admin/admin-header";
import { ButtonLink } from "~/components/site/button-link";
import { getAgeGroups, getAllEventRecords } from "~/features/calendar/queries";
import { isDay, today } from "~/features/calendar/time";
import { parseView } from "~/features/calendar/views";
import { getLeidingUser } from "~/lib/auth";
import CalendarAdminClient from "./CalendarAdminClient";
import { YearCalendarPdf } from "./YearCalendarPdf";
import { getSiteSettings } from "~/features/settings/queries";

type Props = {
  searchParams: Promise<{
    maand?: string | string[];
    weergave?: string | string[];
    datum?: string | string[];
  }>;
};

export default async function CalendarAdminPage({ searchParams }: Props) {
  const session = await getLeidingUser();
  if (!session) redirect("/unauthorized");
  // The calendar right, or leiding planning for their own afdeling.
  const canEdit = session.canCalendar || session.editableAfdelingIds.length > 0;

  const [{ maand, weergave, datum }, events, settings, ageGroups] =
    await Promise.all([
      searchParams,
      getAllEventRecords(),
      getSiteSettings(),
      getAgeGroups(),
    ]);
  const month =
    typeof maand === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(maand)
      ? maand
      : today().slice(0, 7);

  return (
    <>
      <AdminHeader
        title="Kalender"
        description={
          canEdit
            ? "Klik op een dag om er iets te plannen, of op een activiteit om ze aan te passen."
            : "De geplande activiteiten. Aanpassen kan alleen een beheerder."
        }
        action={
          canEdit && (
            <ButtonLink href="/beheer/kalender/nieuw">
              Nieuwe activiteit
            </ButtonLink>
          )
        }
      />
      <CalendarAdminClient
        events={events}
        canEdit={canEdit}
        ageGroups={ageGroups}
        initialView={parseView(weergave, "maand")}
        initialAnchor={
          typeof datum === "string" && isDay(datum) ? datum : `${month}-01`
        }
      />
      <YearCalendarPdf
        initialUrl={settings.calendarPdfUrl}
        canEdit={session.canCalendar}
      />
    </>
  );
}
