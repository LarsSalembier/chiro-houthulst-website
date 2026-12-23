import { AdminHeader } from "~/components/admin/admin-header";
import { emptyEventInput, eventToInput } from "~/features/calendar/input";
import {
  getAgeGroups,
  getAllEventRecords,
  getLocations,
} from "~/features/calendar/queries";
import { isDay, today } from "~/features/calendar/time";
import { requireBeheerAccess } from "~/lib/auth";
import { redirect } from "next/navigation";
import { EventEditor } from "../event-editor";
import { getGallery } from "~/features/gallery/queries";

type Props = {
  searchParams: Promise<{
    datum?: string | string[];
    kopie?: string | string[];
  }>;
};

export default async function NewEventPage({ searchParams }: Props) {
  const access = await requireBeheerAccess();
  if (!access.canCalendar && access.editableAfdelingIds.length === 0) {
    redirect("/unauthorized?reden=beheerder");
  }
  const [{ datum, kopie }, events, ageGroups, locations] = await Promise.all([
    searchParams,
    getAllEventRecords(),
    getAgeGroups(),
    getLocations(),
  ]);
  const gallery = await getGallery();

  const source = events.find((e) => String(e.id) === kopie);
  const startDay = typeof datum === "string" && isDay(datum) ? datum : today();
  const initial = source
    ? {
        ...eventToInput(source),
        title: `${source.title} (kopie)`,
        exceptions: [],
      }
    : {
        ...emptyEventInput(startDay),
        locationId: locations.find((l) => l.isHome)?.id ?? null,
      };

  return (
    <>
      <AdminHeader
        title={source ? "Activiteit dupliceren" : "Nieuwe activiteit"}
        description="Alles behalve de titel en de datum mag later nog."
      />
      <EventEditor
        id={null}
        initial={initial}
        allEvents={events}
        ageGroups={ageGroups}
        locations={locations}
        gallery={gallery}
        allowedGroupIds={access.canCalendar ? null : access.editableAfdelingIds}
      />
    </>
  );
}
