"use client";

import {
  createContext,
  startTransition,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { AgeGroupDot } from "./age-group-dot";
import {
  formatDateTile,
  formatCancelled,
  formatExcluded,
  formatLongDate,
  formatMonth,
  formatPlaceName,
  formatTime,
  formatTimeRange,
  WEEKDAYS,
  formatSeriesStatus,
} from "./format";
import { DateTile } from "./date-tile";
import { isSundayOff, type Occurrence } from "./occurrences";
import { addDays, addMonths, daysBetween, mondayOf, today } from "./time";
import { VIEW_LABELS, type CalendarView } from "./views";

export type { CalendarView } from "./views";
import { cn } from "~/lib/cn";

/**
 * Month, week and list views over the same occurrences, shared by the public
 * calendar and beheer. Plain Tailwind (no HeroUI), so it fits both.
 */

/** View and anchor day, mirrored in the URL without a server round trip. */
export function useCalendarState(initial: {
  view: CalendarView;
  anchor: string;
}) {
  const [view, setViewState] = useState(initial.view);
  const [anchor, setAnchorState] = useState(initial.anchor);
  /** Which way the last step went, for the slide: 1 later, -1 earlier. */
  const [direction, setDirection] = useState<-1 | 0 | 1>(0);

  const sync = useCallback((next: { view: CalendarView; anchor: string }) => {
    const url = new URL(window.location.href);
    url.searchParams.set("weergave", next.view);
    if (next.view === "lijst") url.searchParams.delete("datum");
    else url.searchParams.set("datum", next.anchor);
    window.history.replaceState(null, "", url);
  }, []);

  return {
    view,
    anchor,
    direction,
    // A transition, so <ViewTransition> crossfades from one view to the next.
    setView: (next: CalendarView) => {
      startTransition(() => {
        setDirection(0);
        setViewState(next);
      });
      sync({ view: next, anchor });
    },
    setAnchor: (next: string) => {
      setDirection(next > anchor ? 1 : next < anchor ? -1 : 0);
      setAnchorState(next);
      sync({ view, anchor: next });
    },
  };
}

/** The month or week after (1) or before (-1) the one shown. */
export function stepPeriod(view: "maand" | "week", anchor: string, n: number) {
  return view === "maand"
    ? addMonths(anchor, n)
    : addDays(mondayOf(anchor), 7 * n);
}

/**
 * A month or week that slides like a carousel: going to the next one, the
 * current flies out to the left while the next comes in from the right
 * (the other way round going back). On a phone you can swipe: left for
 * the next one, right for the previous.
 */
export function PeriodSwipe({
  view,
  anchor,
  direction,
  onChange,
  children,
}: {
  view: "maand" | "week";
  anchor: string;
  direction: -1 | 0 | 1;
  onChange: (anchor: string) => void;
  children: React.ReactNode;
}) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const key = `${view}:${view === "maand" ? anchor.slice(0, 7) : mondayOf(anchor)}`;
  // What's on screen now, and what is sliding out (until its animation ends).
  const [current, setCurrent] = useState({ key, node: children });
  const [leaving, setLeaving] = useState<{
    key: string;
    node: React.ReactNode;
    direction: -1 | 1;
  } | null>(null);
  if (current.key !== key) {
    setLeaving(direction === 0 ? null : { ...current, direction: direction });
    setCurrent({ key, node: children });
  } else if (current.node !== children) {
    setCurrent({ key, node: children });
  }
  const sliding = leaving?.direction ?? 0;

  return (
    <div
      className="relative overflow-x-clip"
      onTouchStart={(e) => {
        const touch = e.touches[0];
        start.current =
          e.touches.length === 1 && touch
            ? { x: touch.clientX, y: touch.clientY }
            : null;
      }}
      onTouchEnd={(e) => {
        const from = start.current;
        const touch = e.changedTouches[0];
        start.current = null;
        if (!from || !touch) return;
        const dx = touch.clientX - from.x;
        const dy = touch.clientY - from.y;
        // Clearly sideways, so scrolling down never flips the month.
        if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
        onChange(stepPeriod(view, anchor, dx < 0 ? 1 : -1));
      }}
    >
      {leaving && (
        <div
          key={leaving.key}
          aria-hidden="true"
          inert
          className={cn(
            "pointer-events-none absolute inset-x-0 top-0",
            sliding === 1 ? "period-out-next" : "period-out-prev",
          )}
          onAnimationEnd={() => setLeaving(null)}
        >
          {leaving.node}
        </div>
      )}
      <div
        key={current.key}
        className={cn(
          sliding === 1 && "period-in-next",
          sliding === -1 && "period-in-prev",
        )}
      >
        {current.node}
      </div>
    </div>
  );
}

export function ViewSwitch({
  views,
  value,
  onChange,
}: {
  views: CalendarView[];
  value: CalendarView;
  onChange: (view: CalendarView) => void;
}) {
  return (
    <div
      role="radiogroup"
      aria-label="Weergave"
      className="bg-ink/[0.05] inline-flex rounded-full p-1"
    >
      {views.map((view) => (
        <button
          key={view}
          type="button"
          role="radio"
          aria-checked={value === view}
          onClick={() => onChange(view)}
          className={cn(
            "min-h-9 rounded-full px-4 text-sm font-medium transition-colors",
            value === view
              ? "bg-paper text-ink shadow-[0_1px_2px_rgb(0_0_0/0.08),0_0_0_1px_rgb(0_0_0/0.04)]"
              : "text-ink-soft hover:text-ink",
          )}
        >
          {VIEW_LABELS[view]}
        </button>
      ))}
    </div>
  );
}

/** Previous / title / next, plus "Vandaag" when away from today. */
export function PeriodNav({
  view,
  anchor,
  onChange,
}: {
  view: "maand" | "week";
  anchor: string;
  onChange: (anchor: string) => void;
}) {
  const step = (n: number) => stepPeriod(view, anchor, n);
  const now = today();
  const isCurrent =
    view === "maand"
      ? anchor.slice(0, 7) === now.slice(0, 7)
      : mondayOf(anchor) === mondayOf(now);
  return (
    <div className="flex items-center gap-1">
      <IconButton
        label={view === "maand" ? "Vorige maand" : "Vorige week"}
        onClick={() => onChange(step(-1))}
      >
        <ChevronLeft className="size-5" />
      </IconButton>
      <h2 className="font-display min-w-0 px-1 text-xl leading-tight font-bold sm:min-w-52 sm:text-center sm:text-2xl">
        {view === "maand" ? formatMonth(anchor) : formatWeek(anchor)}
      </h2>
      <IconButton
        label={view === "maand" ? "Volgende maand" : "Volgende week"}
        onClick={() => onChange(step(1))}
      >
        <ChevronRight className="size-5" />
      </IconButton>
      {!isCurrent && (
        <button
          type="button"
          onClick={() => onChange(now)}
          className="text-ink-soft hover:text-ink hover:bg-ink/[0.05] ml-1 min-h-9 rounded-full px-3 text-sm font-medium"
        >
          Vandaag
        </button>
      )}
    </div>
  );
}

function IconButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="text-ink-soft hover:text-ink hover:bg-ink/[0.05] grid size-10 place-items-center rounded-full"
    >
      {children}
    </button>
  );
}

const shortDate = new Intl.DateTimeFormat("nl-BE", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

/** "30 nov. – 6 dec. 2026" */
function formatWeek(anchor: string) {
  const start = mondayOf(anchor);
  const end = addDays(start, 6);
  const d = (day: string) => shortDate.format(new Date(`${day}T12:00:00Z`));
  return `${d(start)} – ${d(end)} ${end.slice(0, 4)}`.replace(/[  ]/g, " ");
}

/**
 * In beheer, clicking an occurrence opens a side panel instead of following
 * its link; the public site just links.
 */
const SelectContext = createContext<((o: Occurrence) => void) | null>(null);
export const OccurrenceSelect = SelectContext.Provider;

function OccurrenceLink({
  occurrence,
  href,
  className,
  title,
  hidden = false,
  children,
}: {
  occurrence: Occurrence;
  href: string;
  className?: string;
  title?: string;
  /** A repeat of one already in the tab order (a multi-day bar's next days). */
  hidden?: boolean;
  children: React.ReactNode;
}) {
  const onSelect = useContext(SelectContext);
  const skip = hidden
    ? ({ "aria-hidden": true, tabIndex: -1 } as const)
    : undefined;
  if (onSelect) {
    return (
      <button
        type="button"
        title={title}
        onClick={() => onSelect(occurrence)}
        className={cn("w-full text-left", className)}
        {...skip}
      >
        {children}
      </button>
    );
  }
  return (
    <Link href={href} title={title} className={className} {...skip}>
      {children}
    </Link>
  );
}

type Linking = {
  hrefFor: (o: Occurrence) => string;
  /** Beheer: a "+" per day to plan something there. */
  newHref?: (day: string) => string;
};

export function monthRange(anchor: string) {
  const first = `${anchor.slice(0, 7)}-01`;
  const gridStart = mondayOf(first);
  const nextMonth = addMonths(first, 1);
  let days = 0;
  for (let d = gridStart; d < nextMonth; d = addDays(d, 1)) days++;
  const weeks = Math.ceil(days / 7);
  return {
    first,
    nextMonth,
    gridStart,
    gridEnd: addDays(gridStart, weeks * 7 - 1),
    weeks,
  };
}

export function weekRange(anchor: string) {
  const start = mondayOf(anchor);
  return { start, end: addDays(start, 6) };
}

const on = (occurrences: Occurrence[], day: string) =>
  occurrences.filter((o) => o.firstDay <= day && o.lastDay >= day);

const multiDay = (o: Occurrence) => o.firstDay !== o.lastDay;

/**
 * A day's items for the month grid: multi-day ones first, oldest first,
 * so each bar keeps its height from one day to the next.
 */
const stacked = (occurrences: Occurrence[], day: string) => {
  const items = on(occurrences, day);
  return [
    ...items
      .filter(multiDay)
      .sort((a, b) => a.firstDay.localeCompare(b.firstDay)),
    ...items.filter((o) => !multiDay(o)),
  ];
};

/** The month as a grid on wide screens, as a list per day on phones. */
export function MonthGrid({
  occurrences,
  anchor,
  hrefFor,
  newHref,
}: { occurrences: Occurrence[]; anchor: string } & Linking) {
  const { first, nextMonth, gridStart, weeks } = monthRange(anchor);
  const now = today();
  const days = Array.from({ length: weeks * 7 }, (_, i) =>
    addDays(gridStart, i),
  );
  const inMonth = occurrences.filter(
    (o) => o.lastDay >= first && o.firstDay < nextMonth,
  );

  return (
    <>
      <div className="hidden md:block">
        <div className="text-ink-soft grid grid-cols-7 pb-2 text-sm">
          {[1, 2, 3, 4, 5, 6, 0].map((d) => (
            <div key={d} className="px-2">
              {WEEKDAYS[d]}
            </div>
          ))}
        </div>
        <div className="border-ink/10 grid grid-cols-7 overflow-hidden rounded-2xl border">
          {days.map((day, i) => {
            const outside = day < first || day >= nextMonth;
            return (
              <div
                key={day}
                className={cn(
                  "group border-ink/10 relative flex min-h-28 flex-col p-1.5",
                  i % 7 !== 6 && "border-r",
                  i < days.length - 7 && "border-b",
                  outside && "bg-ink/[0.02]",
                )}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={cn(
                      "grid size-7 place-items-center rounded-full text-sm tabular-nums",
                      day === now && "bg-bordeaux text-paper font-semibold",
                      outside && day !== now && "text-ink-soft/70",
                    )}
                  >
                    {Number(day.slice(8, 10))}
                  </span>
                  {newHref && (
                    <Link
                      href={newHref(day)}
                      aria-label={`Activiteit toevoegen op ${formatLongDate(day)}`}
                      className="text-ink-soft hover:text-ink hover:bg-ink/[0.06] grid size-7 place-items-center rounded-full opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
                    >
                      <Plus className="size-4" aria-hidden="true" />
                    </Link>
                  )}
                </div>
                <ul className="mt-1 flex flex-1 flex-col gap-1">
                  {stacked(occurrences, day).map((o) => {
                    // The day's activities share its whole box, a bar too:
                    // alone it fills the day, next to something it shares.
                    const count = (d: string) => stacked(occurrences, d).length;
                    return (
                      <li key={o.key} className="flex flex-1 flex-col">
                        <EventPill
                          fill
                          occurrence={o}
                          day={day}
                          href={hrefFor(o)}
                          // A multi-day activity is one bar across the days:
                          // its ends are where it starts and stops, or where
                          // the week row does.
                          segment={
                            multiDay(o)
                              ? {
                                  start: day === o.firstDay || i % 7 === 0,
                                  end: day === o.lastDay || i % 7 === 6,
                                  // Days of the bar in this week row, from here.
                                  length: Math.min(
                                    daysBetween(day, o.lastDay) + 1,
                                    7 - (i % 7),
                                  ),
                                  // Where the bar steps down to a shared day,
                                  // round the corner it leaves behind.
                                  shorterNext:
                                    day !== o.lastDay &&
                                    i % 7 !== 6 &&
                                    count(addDays(day, 1)) > count(day),
                                  shorterPrev:
                                    day !== o.firstDay &&
                                    i % 7 !== 0 &&
                                    count(addDays(day, -1)) > count(day),
                                }
                              : undefined
                          }
                        />
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </div>

      <div className="md:hidden">
        <DayList
          days={days.filter((d) => d >= first && d < nextMonth)}
          occurrences={inMonth}
          hrefFor={hrefFor}
          empty="Niets gepland deze maand."
        />
      </div>
    </>
  );
}

/** Seven columns on wide screens, one day under the other on phones. */
export function WeekView({
  occurrences,
  anchor,
  hrefFor,
  newHref,
}: { occurrences: Occurrence[]; anchor: string } & Linking) {
  const { start } = weekRange(anchor);
  const now = today();
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));

  return (
    <>
      <div className="border-ink/10 hidden grid-cols-7 overflow-hidden rounded-2xl border md:grid">
        {days.map((day, i) => {
          const tile = formatDateTile({ firstDay: day, lastDay: day });
          return (
            <div
              key={day}
              className={cn(
                "group border-ink/10 min-h-72 p-2",
                i < 6 && "border-r",
              )}
            >
              <div className="flex items-start justify-between px-1 pb-3">
                <div className="leading-none">
                  <span className="text-ink-soft block text-xs font-semibold">
                    {tile.weekday}
                  </span>
                  <span
                    className={cn(
                      "font-display mt-1 inline-grid size-9 place-items-center rounded-full text-xl font-bold tabular-nums",
                      day === now && "bg-bordeaux text-paper",
                    )}
                  >
                    {Number(day.slice(8, 10))}
                  </span>
                </div>
                {newHref && (
                  <Link
                    href={newHref(day)}
                    aria-label={`Activiteit toevoegen op ${formatLongDate(day)}`}
                    className="text-ink-soft hover:text-ink hover:bg-ink/[0.06] grid size-7 place-items-center rounded-full opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
                  >
                    <Plus className="size-4" aria-hidden="true" />
                  </Link>
                )}
              </div>
              <ul className="space-y-1.5">
                {on(occurrences, day).map((o) => (
                  <li key={o.key}>
                    <WeekCard occurrence={o} day={day} href={hrefFor(o)} />
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
      <div className="md:hidden">
        <DayList
          days={days}
          occurrences={occurrences}
          hrefFor={hrefFor}
          showEmptyDays
        />
      </div>
    </>
  );
}

/** The agenda: everything from `from`, grouped by month. */
export function AgendaList({
  occurrences,
  hrefFor,
  empty,
}: {
  occurrences: Occurrence[];
  hrefFor: (o: Occurrence) => string;
  empty: React.ReactNode;
}) {
  const months: { month: string; items: Occurrence[] }[] = [];
  for (const o of occurrences) {
    const month = o.firstDay.slice(0, 7);
    const last = months.at(-1);
    if (last?.month === month) last.items.push(o);
    else months.push({ month, items: [o] });
  }
  if (months.length === 0)
    return <div className="text-ink-soft text-lg">{empty}</div>;

  return (
    <>
      {months.map(({ month, items }) => (
        <section
          key={month}
          aria-labelledby={`maand-${month}`}
          className="mt-12 first:mt-0"
        >
          <h2
            id={`maand-${month}`}
            className="font-display text-2xl leading-tight font-bold"
          >
            {formatMonth(`${month}-01`)}
          </h2>
          <ul className="divide-ink/10 border-ink/10 mt-4 divide-y border-y">
            {items.map((o) => (
              <AgendaRow key={o.key} occurrence={o} href={hrefFor(o)} />
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}

function DayList({
  days,
  occurrences,
  hrefFor,
  empty,
  showEmptyDays = false,
}: {
  days: string[];
  occurrences: Occurrence[];
  hrefFor: (o: Occurrence) => string;
  empty?: string;
  showEmptyDays?: boolean;
}) {
  const withItems = days
    .map((day) => ({ day, items: on(occurrences, day) }))
    .filter((d) => showEmptyDays || d.items.length > 0);
  if (withItems.length === 0)
    return <p className="text-ink-soft border-ink/10 border-y py-8">{empty}</p>;
  return (
    <ul className="divide-ink/10 border-ink/10 divide-y border-y">
      {withItems.map(({ day, items }) => (
        <li key={day} className="grid grid-cols-[3.5rem_1fr] gap-4 py-4">
          <DayLabel day={day} />
          {items.length === 0 ? (
            <span className="text-ink-soft self-center text-sm">
              Niets gepland
            </span>
          ) : (
            <ul className="space-y-2">
              {items.map((o) => (
                <li key={o.key}>
                  <OccurrenceLink
                    occurrence={o}
                    href={hrefFor(o)}
                    className="block"
                  >
                    <OccurrenceTitle occurrence={o} />
                    <span className="text-ink-soft block text-sm">
                      {detailLine(o)}
                    </span>
                  </OccurrenceLink>
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  );
}

function DayLabel({ day }: { day: string }) {
  return (
    <DateTile
      occurrence={{ firstDay: day, lastDay: day }}
      highlight={day === today()}
    />
  );
}

function OccurrenceTitle({ occurrence: o }: { occurrence: Occurrence }) {
  const off = isSundayOff(o);
  return (
    <span
      className={cn(
        "flex items-center gap-2 font-medium",
        off && "text-ink-soft line-through",
      )}
    >
      <AgeGroupDot color={o.event.ageGroups[0]?.color ?? null} />
      {o.title}
    </span>
  );
}

/** "14u – 17u, Chiroheem", or why it doesn't happen. */
export function detailLine(o: Occurrence) {
  if (o.replacedBy || o.cancelled) return formatSeriesStatus(o);
  const parts = [
    formatTimeRange(o),
    formatPlaceName(o),
    formatExcluded(o, []) ?? o.note,
  ];
  if (!o.event.isPublished) parts.unshift("Concept");
  return parts.filter(Boolean).join(", ");
}

function EventPill({
  occurrence: o,
  day,
  href,
  segment,
  fill = false,
}: {
  occurrence: Occurrence;
  day: string;
  href: string;
  /** Part of a multi-day bar: whether this day is a start or an end of it. */
  segment?: {
    start: boolean;
    end: boolean;
    length: number;
    /** The next/previous day is shared, so the bar is lower there. */
    shorterNext?: boolean;
    shorterPrev?: boolean;
  };
  /** The only one that day: fills the day's box. */
  fill?: boolean;
}) {
  const off = isSundayOff(o);
  const showTime = !o.allDay && day === o.firstDay;
  const continued = segment && !segment.start;
  return (
    <OccurrenceLink
      occurrence={o}
      href={href}
      title={`${o.title}: ${detailLine(o)}`}
      hidden={continued}
      className={cn(
        "flex gap-1.5 rounded-md px-1.5 py-1 text-xs leading-tight font-medium transition-colors",
        fill ? "flex-1 items-start py-1.5" : "items-center",
        // A bar's title runs on along the bar, so only lone pills clip.
        fill && !segment && "overflow-hidden",
        // Run through the cell padding (6px) and border (1px) into the
        // next day, with rounded corners only at the bar's ends.
        segment && !segment.start && "-ml-1.5 rounded-l-none",
        // The start sits above the rest, so its title can run along the bar.
        segment?.start && "relative z-10",
        segment && !segment.end && "-mr-[7px] rounded-r-none",
        segment?.shorterNext && "rounded-br-md",
        segment?.shorterPrev && "rounded-bl-md",
        // Activities stand out in the theme colour; a Chirozondag is a
        // clear tint of it; one that doesn't happen is grey.
        off
          ? "bg-ink/[0.05] text-ink-soft"
          : o.isRecurring
            ? "bg-bordeaux/15 text-bordeaux hover:bg-bordeaux/25"
            : "bg-bordeaux text-paper hover:bg-bordeaux-deep",
        !o.event.isPublished &&
          "border-ink/30 text-ink border border-dashed bg-transparent",
      )}
    >
      {o.event.ageGroups.length > 0 && !continued && (
        <AgeGroupDot
          color={o.event.ageGroups[0]?.color ?? null}
          className="size-2 ring-1 ring-white/70"
        />
      )}
      <span
        className={cn(
          "min-w-0",
          // With the whole box, a long title wraps; otherwise it's cut.
          fill && !segment ? "line-clamp-4" : "truncate",
          off && "line-through",
          // The title once per bar and week row; the rest keeps its height.
          continued && "invisible",
          segment?.start && "shrink-0",
        )}
        // A bar's title may use the bar's whole width in this row: each
        // further day adds a cell (padding 12px and border 1px included).
        style={
          segment?.start && segment.length > 1
            ? {
                maxWidth: `calc(${segment.length * 100}% + ${(segment.length - 1) * 13}px - 0.75rem)`,
              }
            : undefined
        }
      >
        {showTime && (
          <span className="mr-1 tabular-nums opacity-75">
            {formatTime(o.start)}
          </span>
        )}
        {o.title}
      </span>
    </OccurrenceLink>
  );
}

function WeekCard({
  occurrence: o,
  day,
  href,
}: {
  occurrence: Occurrence;
  day: string;
  href: string;
}) {
  const off = isSundayOff(o);
  return (
    <OccurrenceLink
      occurrence={o}
      href={href}
      className={cn(
        "block rounded-lg px-2 py-1.5 text-sm leading-snug transition-colors",
        o.isRecurring
          ? "bg-ink/[0.05] hover:bg-ink/[0.09]"
          : "bg-bordeaux/10 hover:bg-bordeaux/[0.16]",
        !o.event.isPublished &&
          "border-ink/30 border border-dashed bg-transparent",
        off && "opacity-60",
      )}
    >
      <span
        className={cn(
          "flex items-center gap-1.5 font-medium",
          off && "line-through",
        )}
      >
        <AgeGroupDot
          color={o.event.ageGroups[0]?.color ?? null}
          className="size-2"
        />
        <span className="min-w-0 truncate">{o.title}</span>
      </span>
      <span className="text-ink-soft mt-0.5 block text-xs">
        {off
          ? detailLine(o)
          : day === o.firstDay
            ? (formatTimeRange(o) ?? "Hele dag")
            : "Vervolg"}
      </span>
    </OccurrenceLink>
  );
}

function AgendaRow({
  occurrence: o,
  href,
}: {
  occurrence: Occurrence;
  href: string;
}) {
  return (
    <li>
      <OccurrenceLink
        occurrence={o}
        href={href}
        // The text centred on the date tile, so the title and its details
        // sit level with "zo / 27".
        className="group hover:bg-ink/[0.03] -mx-3 grid grid-cols-[3.5rem_1fr] items-center gap-x-4 rounded-xl px-3 py-4 sm:grid-cols-[4.5rem_1fr_auto]"
      >
        <DateTile occurrence={o} />
        <span>
          <span
            className={cn(
              "font-display decoration-bordeaux/40 block text-lg leading-tight font-semibold underline-offset-4 group-hover:underline",
              o.cancelled && "text-ink-soft line-through",
            )}
          >
            {o.title}
          </span>
          {o.cancelled ? (
            <span className="text-bordeaux mt-1 block font-medium">
              {formatCancelled(o)}
            </span>
          ) : (
            <>
              <span className="text-ink-soft mt-1 block">
                {[formatTimeRange(o), formatPlaceName(o)]
                  .filter(Boolean)
                  .join(", ")}
              </span>
              {(formatExcluded(o, []) ?? o.note) && (
                <span className="text-bordeaux mt-1 block font-medium">
                  {formatExcluded(o, []) ?? o.note}
                </span>
              )}
            </>
          )}
        </span>
        {/* Only when it's for some afdelingen; for everyone needs no label. */}
        {o.event.ageGroups.length > 0 && (
          <span className="text-ink-soft col-start-2 mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm sm:col-start-auto sm:mt-0 sm:justify-end">
            {o.event.ageGroups.map((g) => (
              <span key={g.id} className="inline-flex items-center gap-1.5">
                <AgeGroupDot color={g.color} />
                {g.name}
              </span>
            ))}
          </span>
        )}
      </OccurrenceLink>
    </li>
  );
}
