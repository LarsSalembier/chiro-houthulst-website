"use client";

import { useMemo, useState } from "react";
import { SubscribeOptions } from "~/features/calendar/add-to-calendar";
import { FileDown } from "lucide-react";
import { AgeGroupDot } from "~/features/calendar/age-group-dot";
import { groupSlug } from "~/features/age-groups/chiro";
import {
  AgendaList,
  MonthGrid,
  monthRange,
  PeriodNav,
  useCalendarState,
  ViewSwitch,
  WeekView,
  weekRange,
} from "~/features/calendar/calendar-views";
import {
  expandEvents,
  forGroup,
  isForAgeGroup,
  type AgeGroupRecord,
  type EventRecord,
  type Occurrence,
} from "~/features/calendar/occurrences";
import { addMonths, today } from "~/features/calendar/time";
import type { CalendarView } from "~/features/calendar/views";
import { cn } from "~/lib/cn";

export function PublicCalendar({
  events,
  groups,
  initialGroupId,
  initialView,
  initialAnchor,
  feedBase,
  facebookUrl,
  pdf,
}: {
  pdf: { url: string; label: string } | null;
  events: EventRecord[];
  groups: AgeGroupRecord[];
  initialGroupId: number | null;
  initialView: CalendarView;
  initialAnchor: string;
  feedBase: string;
  facebookUrl: string;
}) {
  const { view, anchor, setView, setAnchor } = useCalendarState({
    view: initialView,
    anchor: initialAnchor,
  });
  const [groupId, setGroupIdState] = useState(initialGroupId);
  const setGroupId = (id: number | null) => {
    setGroupIdState(id);
    const url = new URL(window.location.href);
    if (id === null) url.searchParams.delete("afdeling");
    else {
      const chosen = groups.find((g) => g.id === id);
      if (chosen) url.searchParams.set("afdeling", groupSlug(chosen));
    }
    url.searchParams.delete("groep");
    window.history.replaceState(null, "", url);
  };
  const group = groups.find((g) => g.id === groupId);
  const filters = groups.filter((g) => g.active);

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
      expandEvents(events, { from: range.start, to: range.end })
        .filter(
          (o) =>
            // A replaced Sunday is shown by the event that replaces it.
            !o.replacedBy && (!group || isForAgeGroup(o, group, groups)),
        )
        // Show the group's own hours ("tot 18u") when filtering on it.
        .map((o) => (group ? forGroup(o, group, groups) : o)),
    [events, range.start, range.end, group, groups],
  );
  const hrefFor = (o: Occurrence) => o.href;

  return (
    <>
      {filters.length > 0 && (
        <div
          role="radiogroup"
          aria-label="Afdeling"
          className="mt-8 flex flex-wrap gap-2"
        >
          <Chip active={groupId === null} onClick={() => setGroupId(null)}>
            Iedereen
          </Chip>
          {filters.map((g) => (
            <Chip
              key={g.id}
              active={groupId === g.id}
              onClick={() => setGroupId(g.id)}
            >
              <AgeGroupDot color={g.color} />
              {g.name}
            </Chip>
          ))}
        </div>
      )}

      <section
        aria-labelledby="abonneren"
        className="bg-ink/[0.03] mt-8 rounded-3xl px-5 py-5 sm:px-6"
      >
        <h2
          id="abonneren"
          className="font-display text-lg leading-tight font-bold"
        >
          {group
            ? `De kalender van de ${group.name} in je eigen agenda`
            : "De kalender in je eigen agenda"}
        </h2>
        <p className="text-ink-soft mt-1 mb-4 text-sm">
          Eén keer instellen: nieuwe activiteiten en wijzigingen komen er
          vanzelf bij, op je gsm en je computer.
        </p>
        <SubscribeOptions
          name={group ? `Chiro Houthulst: ${group.name}` : "Chiro Houthulst"}
          feedUrl={`${feedBase}${group ? `?afdeling=${groupSlug(group)}` : ""}`}
        />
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

      {view === "lijst" && (
        <AgendaList
          occurrences={occurrences}
          hrefFor={hrefFor}
          empty={
            <>
              Er staat nog niets gepland. Het laatste nieuws staat altijd eerst
              op{" "}
              <a
                href={facebookUrl}
                className="text-bordeaux font-medium underline underline-offset-4"
              >
                onze Facebookpagina
              </a>
              .
            </>
          }
        />
      )}
      {view === "maand" && (
        <MonthGrid
          occurrences={occurrences}
          anchor={anchor}
          hrefFor={hrefFor}
        />
      )}
      {view === "week" && (
        <WeekView occurrences={occurrences} anchor={anchor} hrefFor={hrefFor} />
      )}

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

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onClick}
      className={cn(
        "press inline-flex min-h-11 items-center gap-2 rounded-full border px-4 font-medium transition-colors",
        active
          ? "border-ink bg-ink text-paper"
          : "border-ink/15 hover:border-ink/40",
      )}
    >
      {children}
    </button>
  );
}
