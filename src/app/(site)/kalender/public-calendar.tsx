"use client";

import { useMemo, ViewTransition } from "react";
import { SubscribeOptions } from "~/features/calendar/add-to-calendar";
import { FileDown } from "lucide-react";
import {
  AgendaList,
  MonthGrid,
  monthRange,
  PeriodNav,
  PeriodSwipe,
  useCalendarState,
  ViewSwitch,
  WeekView,
  weekRange,
} from "~/features/calendar/calendar-views";
import {
  expandEvents,
  type EventRecord,
  type Occurrence,
} from "~/features/calendar/occurrences";
import { addMonths, today } from "~/features/calendar/time";
import type { CalendarView } from "~/features/calendar/views";

export function PublicCalendar({
  events,
  initialView,
  initialAnchor,
  feedBase,
  facebookUrl,
  pdf,
}: {
  pdf: { url: string; label: string } | null;
  events: EventRecord[];
  initialView: CalendarView;
  initialAnchor: string;
  feedBase: string;
  facebookUrl: string;
}) {
  const { view, anchor, direction, setView, setAnchor } = useCalendarState({
    view: initialView,
    anchor: initialAnchor,
  });
  const range =
    view === "lijst"
      ? { start: today(), end: addMonths(today(), 6) }
      : view === "week"
        ? weekRange(anchor)
        : {
            start: monthRange(anchor).gridStart,
            end: monthRange(anchor).gridEnd,
          };

  const occurrences = useMemo(
    () =>
      // A replaced Sunday is shown by the event that replaces it.
      expandEvents(events, { from: range.start, to: range.end }).filter(
        (o) => !o.replacedBy,
      ),
    [events, range.start, range.end],
  );
  const hrefFor = (o: Occurrence) => o.href;

  return (
    <>
      <section
        aria-labelledby="abonneren"
        className="bg-ink/[0.03] mt-8 rounded-3xl px-5 py-5 sm:px-6"
      >
        <h2
          id="abonneren"
          className="font-display text-lg leading-tight font-bold"
        >
          De kalender in je eigen agenda
        </h2>
        <p className="text-ink-soft mt-1 mb-4 text-sm">
          Eén keer instellen: nieuwe activiteiten en wijzigingen komen er
          vanzelf bij, op je gsm en je computer.
        </p>
        <SubscribeOptions name="Chiro Houthulst" feedUrl={feedBase} />
      </section>

      <div className="mt-10 mb-6 flex flex-wrap items-center justify-between gap-4">
        {view === "lijst" ? (
          <h2 className="font-display text-xl leading-tight font-bold sm:text-2xl">
            De komende maanden
          </h2>
        ) : (
          <PeriodNav view={view} anchor={anchor} onChange={setAnchor} />
        )}
        <ViewSwitch
          views={["maand", "week", "lijst"]}
          value={view}
          onChange={setView}
        />
      </div>

      {/* Switching views crossfades (styles: globals.css). */}
      <ViewTransition key={view} enter="view-in" exit="view-out" default="none">
        <div>
          {view === "lijst" && (
            <AgendaList
              occurrences={occurrences}
              hrefFor={hrefFor}
              empty={
                <>
                  Er staat nog niets gepland.
                  {facebookUrl && (
                    <>
                      {" "}
                      Het laatste nieuws staat altijd eerst op{" "}
                      <a
                        href={facebookUrl}
                        className="text-bordeaux font-medium underline underline-offset-4"
                      >
                        onze Facebookpagina
                      </a>
                      .
                    </>
                  )}
                </>
              }
            />
          )}
          {view !== "lijst" && (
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
                  hrefFor={hrefFor}
                />
              ) : (
                <WeekView
                  occurrences={occurrences}
                  anchor={anchor}
                  hrefFor={hrefFor}
                />
              )}
            </PeriodSwipe>
          )}
        </div>
      </ViewTransition>

      {pdf && (
        <p className="text-ink-soft border-ink/10 mt-16 border-t pt-6">
          Liever op papier?{" "}
          <a
            href={pdf.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-bordeaux inline-flex items-center gap-1.5 font-medium underline underline-offset-4"
          >
            <FileDown className="size-4" aria-hidden="true" />
            {pdf.label} (PDF)
          </a>
          . Die maakten we bij de start van het jaar; wijzigingen staan enkel in
          de kalender hierboven.
        </p>
      )}
    </>
  );
}
