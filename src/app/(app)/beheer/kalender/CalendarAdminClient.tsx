"use client";

import { useMemo, useState, ViewTransition } from "react";
import { useOverlayState } from "@heroui/react";
import { OccurrencePanel } from "./OccurrencePanel";
import Link from "next/link";
import {
  MonthGrid,
  OccurrenceSelect,
  monthRange,
  PeriodNav,
  useCalendarState,
  PeriodSwipe,
  ViewSwitch,
  WeekView,
  weekRange,
  type CalendarView,
} from "~/features/calendar/calendar-views";
import { AdminSectionHeader } from "~/components/admin/admin-header";
import {
  formatAgeGroups,
  formatEventDate,
  formatPlaceName,
  formatRecurrence,
  formatTimeRange,
} from "~/features/calendar/format";
import {
  expandEvents,
  type AgeGroupRecord,
  type EventRecord,
  type Occurrence,
} from "~/features/calendar/occurrences";
import { brusselsDay, today } from "~/features/calendar/time";

export default function CalendarAdminClient({
  events,
  canEdit,
  initialView,
  initialAnchor,
  ageGroups,
}: {
  ageGroups: AgeGroupRecord[];
  events: EventRecord[];
  canEdit: boolean;
  initialView: CalendarView;
  initialAnchor: string;
}) {
  const panel = useOverlayState();
  const [selected, setSelected] = useState<Occurrence | null>(null);
  const [opens, setOpens] = useState(0);
  const select = (o: Occurrence) => {
    setSelected(o);
    setOpens((n) => n + 1);
    panel.open();
  };
  const { view, anchor, direction, setView, setAnchor } = useCalendarState({
    view: initialView,
    anchor: initialAnchor,
  });
  const range =
    view === "week"
      ? weekRange(anchor)
      : {
          start: monthRange(anchor).gridStart,
          end: monthRange(anchor).gridEnd,
        };
  const occurrences = useMemo(
    () => expandEvents(events, { from: range.start, to: range.end }),
    [events, range.start, range.end],
  );
  const linking = {
    hrefFor: (o: Occurrence) => (canEdit ? editHref(o) : o.href),
    newHref: canEdit
      ? (day: string) => `/beheer/kalender/nieuw?datum=${day}`
      : undefined,
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        {view === "lijst" ? (
          <span />
        ) : (
          <PeriodNav view={view} anchor={anchor} onChange={setAnchor} />
        )}
        <ViewSwitch
          views={["maand", "week", "lijst"]}
          value={view}
          onChange={setView}
        />
      </div>

      <OccurrenceSelect value={canEdit ? select : null}>
        <ViewTransition
          key={view}
          enter="view-in"
          exit="view-out"
          default="none"
        >
          <div>
            {view !== "lijst" && (
              <>
                <PeriodSwipe
                  view={view}
                  anchor={anchor}
                  direction={direction}
                  onChange={setAnchor}
                >
                  {view === "maand" ? (
                    <MonthGrid
                      occurrences={occurrences}
                      anchor={anchor}
                      {...linking}
                    />
                  ) : (
                    <WeekView
                      occurrences={occurrences}
                      anchor={anchor}
                      {...linking}
                    />
                  )}
                </PeriodSwipe>
                <Legend />
              </>
            )}
            {view === "lijst" && <ListView events={events} canEdit={canEdit} />}
          </div>
        </ViewTransition>
      </OccurrenceSelect>
      {selected && (
        <OccurrencePanel
          key={opens}
          state={panel}
          occurrence={selected}
          ageGroups={ageGroups}
        />
      )}
    </div>
  );
}

function editHref(o: Occurrence) {
  return o.isRecurring
    ? `/beheer/kalender/${o.event.id}?datum=${o.date}`
    : `/beheer/kalender/${o.event.id}`;
}

function Legend() {
  return (
    <p className="text-ink-soft mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs">
      <span className="inline-flex items-center gap-1.5">
        <span className="bg-bordeaux/10 inline-block size-3 rounded" />{" "}
        Activiteit
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="bg-paper-deep inline-block size-3 rounded" /> Herhaling
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="border-ink/30 inline-block size-3 rounded border border-dashed" />{" "}
        Concept
      </span>
      <span>Doorstreept: gaat niet door of vervangen</span>
    </p>
  );
}

function ListView({
  events,
  canEdit,
}: {
  events: EventRecord[];
  canEdit: boolean;
}) {
  const now = today();
  const isUpcoming = (e: EventRecord) =>
    e.recurrence
      ? !e.recurrence.until || e.recurrence.until >= now
      : brusselsDay(e.endDate ?? e.startDate) >= now;
  const upcoming = events.filter(isUpcoming);
  const past = events.filter((e) => !isUpcoming(e)).reverse();

  return (
    <>
      <AdminSectionHeader title="Gepland" />
      {upcoming.length > 0 ? (
        <EventTable events={upcoming} canEdit={canEdit} />
      ) : (
        <div className="border-ink/10 flex flex-col items-start gap-4 border-y py-8">
          <p className="text-ink-soft">
            Er staan geen komende activiteiten in de kalender.
          </p>
          {canEdit && (
            <Link
              href="/beheer/kalender/nieuw"
              className="text-bordeaux font-semibold hover:underline"
            >
              Activiteit toevoegen
            </Link>
          )}
        </div>
      )}
      {past.length > 0 && (
        <>
          <AdminSectionHeader title="Voorbij" />
          <EventTable events={past} canEdit={canEdit} />
        </>
      )}
    </>
  );
}

function EventTable({
  events,
  canEdit,
}: {
  events: EventRecord[];
  canEdit: boolean;
}) {
  return (
    <div className="-mx-5 overflow-x-auto sm:mx-0">
      <table className="w-full text-left">
        <thead className="text-ink-soft border-ink/10 border-b text-sm">
          <tr>
            <th className="py-3 pr-4 pl-5 font-normal sm:pl-0">Activiteit</th>
            <th className="hidden py-3 pr-4 font-normal md:table-cell">Waar</th>
            <th className="hidden py-3 pr-4 font-normal lg:table-cell">
              Voor wie
            </th>
            <th className="py-3 pr-5 font-normal sm:pr-0">Status</th>
          </tr>
        </thead>
        <tbody className="divide-ink/10 divide-y">
          {events.map((event) => {
            const [o] = expandEvents([event], {
              from: brusselsDay(event.startDate),
              to: brusselsDay(event.endDate ?? event.startDate),
            });
            return (
              <tr key={event.id} className="align-baseline">
                <td className="py-4 pr-4 pl-5 sm:pl-0">
                  <Link
                    href={
                      canEdit
                        ? `/beheer/kalender/${event.id}`
                        : `/kalender/${event.id}`
                    }
                    className="font-medium hover:underline"
                  >
                    {event.title}
                  </Link>
                  <span className="text-ink-soft mt-1 block text-sm">
                    {event.recurrence && o
                      ? `${formatRecurrence(event.recurrence, o.firstDay)}${formatTimeRange(o) ? `, ${formatTimeRange(o)}` : ""}`
                      : o
                        ? formatEventDate(o, { withYear: true })
                        : ""}
                  </span>
                </td>
                <td className="text-ink-soft hidden py-4 pr-4 md:table-cell">
                  {o ? formatPlaceName(o) : ""}
                </td>
                <td className="text-ink-soft hidden py-4 pr-4 lg:table-cell">
                  {formatAgeGroups(event.ageGroups)}
                </td>
                <td className="py-4 pr-5 text-sm whitespace-nowrap sm:pr-0">
                  {event.status === "cancelled" ? (
                    <span className="text-bordeaux font-medium">
                      Geannuleerd
                    </span>
                  ) : !event.isPublished ? (
                    <span className="text-ink-soft">Concept</span>
                  ) : (
                    "Op de website"
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
