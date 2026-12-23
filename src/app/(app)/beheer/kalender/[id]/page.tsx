import { notFound } from "next/navigation";
import { versionOf } from "~/lib/version";
import Link from "next/link";
import { AdminHeader } from "~/components/admin/admin-header";
import { eventToInput } from "~/features/calendar/input";
import { eventSlug } from "~/features/calendar/occurrences";
import {
  getAgeGroups,
  getAllEventRecords,
  getLocations,
} from "~/features/calendar/queries";
import { requireBeheerAccess } from "~/lib/auth";
import { redirect } from "next/navigation";
import { EventEditor } from "../event-editor";
import { getGallery } from "~/features/gallery/queries";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EditEventPage({ params }: Props) {
  const access = await requireBeheerAccess();
  if (!access.canCalendar && access.editableAfdelingIds.length === 0) {
    redirect("/unauthorized?reden=beheerder");
  }
  const [{ id }, events, ageGroups, locations] = await Promise.all([
    params,
    getAllEventRecords(),
    getAgeGroups(),
    getLocations(),
  ]);
  const gallery = await getGallery();
  const event = events.find((e) => String(e.id) === id);
  if (!event) notFound();

  return (
    <>
      <AdminHeader
        title={event.recurrence ? "Reeks bewerken" : "Activiteit bewerken"}
        description={
          event.recurrence
            ? "Wijzigingen gelden voor elke datum. Eén datum aanpassen of schrappen doe je bij Data en uitzonderingen."
            : "Pas aan wat nodig is en sla op."
        }
        action={
          event.isPublished && (
            <Link
              href={`/kalender/${eventSlug(event)}`}
              className="text-ink-soft hover:text-ink text-sm font-medium underline underline-offset-4"
            >
              Bekijk op de website
            </Link>
          )
        }
      />
      <EventEditor
        key={event.id}
        id={event.id}
        initial={eventToInput(event)}
        version={versionOf(event.updatedAt)}
        allEvents={events}
        ageGroups={ageGroups}
        locations={locations}
        gallery={gallery}
        allowedGroupIds={access.canCalendar ? null : access.editableAfdelingIds}
      />
    </>
  );
}
