import { routeDestination } from "~/lib/route";
import { slugify } from "~/lib/slug";
import {
  addDays,
  addMonths,
  brusselsDay,
  brusselsTime,
  daysBetween,
  daysInMonth,
  mondayOf,
  splitDay,
  weekday,
  zonedInstant,
} from "./time";
import type { Afdeling } from "~/features/age-groups/chiro";
import type {
  EventLink,
  EventPrice,
  EventRegistration,
  EventStatus,
  Gender,
  GroupLeader,
  GroupTimes,
  Recurrence,
} from "./types";

/**
 * Turns stored events (one-offs and series) into the dated occurrences every
 * calendar view shows. Pure, so the admin month grid can run it in the
 * browser and the public pages on the server with the same result.
 */

export type PlaceRecord = {
  id: number;
  name: string;
  street: string | null;
  postalCode: string | null;
  city: string | null;
  directions: string | null;
  description?: string | null;
  mapsUrl: string | null;
  isHome: boolean;
};

export type AgeGroupRecord = {
  id: number;
  /** When it last changed (sitemap). */
  updatedAt?: Date | null;
  name: string;
  color: string | null;
  afdeling: Afdeling | null;
  firstGrade: number | null;
  lastGrade: number | null;
  description: string | null;
  infoUrl: string | null;
  photoUrl: string | null;
  leidingPhotoUrl: string | null;
  badgeUrl: string | null;
  mascotName: string | null;
  mascotImageUrl: string | null;
  leaders: GroupLeader[];
  active: boolean;
  gender: Gender | null;
  /** The split group this one is a part of. */
  parentId: number | null;
  order: number;
};

export type ExceptionRecord = {
  date: string;
  cancelled: boolean;
  /** Afdelingen without Chiro this date; the others still have it. */
  excludedAgeGroupIds: number[];
  /** The same afdelingen as records, for their names. */
  excludedGroups?: AgeGroupRecord[];
  note: string | null;
  title: string | null;
  startTime: string | null;
  endTime: string | null;
  locationId: number | null;
  location: string | null;
  savedLocation: PlaceRecord | null;
};

export type EventRecord = {
  id: number;
  /** Its version, for the editor (see concurrency.ts). */
  updatedAt?: Date | null;
  title: string;
  description: string | null;
  startDate: Date;
  endDate: Date | null;
  allDay: boolean;
  recurrence: Recurrence | null;
  yieldsToEvents: boolean;
  replacesRecurring: boolean;
  replacesWeekend: boolean;
  isSpecialSunday: boolean;
  status: EventStatus;
  isPublished: boolean;
  locationId: number | null;
  location: string | null;
  savedLocation: PlaceRecord | null;
  prices: EventPrice[];
  registration: EventRegistration;
  registrationInfo: string | null;
  registrationUrl: string | null;
  signUpDeadline: Date | null;
  capacity: number | null;
  isFull: boolean;
  links: EventLink[];
  groupTimes: GroupTimes[];
  coverImageUrl: string | null;
  showCover: boolean;
  isCamp: boolean;
  ageGroups: AgeGroupRecord[];
  exceptions: ExceptionRecord[];
};

export type Place = {
  name: string;
  /** "Jonkershovestraat 101S, 8650 Houthulst" */
  address: string | null;
  directions: string | null;
  description: string | null;
  mapsUrl: string;
  /** What to navigate to (see routeDestination). */
  routeTo: string;
  /** A Google Maps link picked by hand in beheer, if any. */
  customMapsUrl: string | null;
  isHome: boolean;
};

export type Occurrence = {
  /** Unique per occurrence: "12" or "12:2026-12-06". */
  key: string;
  event: EventRecord;
  /** The Brussels day this occurrence was planned on (exceptions use it). */
  date: string;
  start: Date;
  end: Date | null;
  allDay: boolean;
  /** Days to show it on. A night that ends the next morning stays one day. */
  firstDay: string;
  lastDay: string;
  title: string;
  place: Place | null;
  cancelled: boolean;
  /** Public note for this date ("Kerstvakantie"). */
  note: string | null;
  /** The event that takes this date's place (series that yield only). */
  replacedBy: {
    id: number;
    title: string;
    date: string;
    /** The activity is this day's Chirozondag (isSpecialSunday). */
    special: boolean;
  } | null;
  /** Titles of the series this one-off replaces that day. */
  replaces: string[];
  /**
   * Afdelingen this date isn't for (series only): set by hand, or because
   * they're on an activity of their own (the Ribbel- en Speelclubweekend).
   */
  excluded: {
    groups: Pick<AgeGroupRecord, "id" | "name" | "afdeling" | "gender">[];
    ids: number[];
    because: { id: number; title: string }[];
  };
  isRecurring: boolean;
  exception: ExceptionRecord | null;
  href: string;
};

/**
 * A readable, stable-enough URL part: "al-dente-2027-02-27" for an activity,
 * "chirozondag-2026" for a series (by Chirojaar).
 */
export function eventSlug(
  event: Pick<EventRecord, "title" | "startDate" | "recurrence">,
) {
  const day = brusselsDay(event.startDate);
  if (event.recurrence) {
    const year =
      Number(day.slice(5, 7)) >= 9
        ? day.slice(0, 4)
        : String(Number(day.slice(0, 4)) - 1);
    return `${slugify(event.title)}-${year}`;
  }
  return `${slugify(event.title)}-${day}`;
}

/** The last day to show an event on. */
export function displayLastDay(start: Date, end: Date | null, allDay: boolean) {
  const first = brusselsDay(start);
  if (!end) return first;
  const endDay = brusselsDay(end);
  if (endDay <= first) return first;
  if (allDay) return endDay;
  const endTime = brusselsTime(end);
  // Midnight belongs to the day before.
  if (endTime === "00:00")
    return addDays(endDay, -1) < first ? first : addDays(endDay, -1);
  // A fuif until 3u is still the evening it started.
  if (daysBetween(first, endDay) === 1 && endTime <= "12:00") return first;
  return endDay;
}

export function placeOf(
  saved: PlaceRecord | null,
  text: string | null,
): Place | null {
  if (saved) {
    const cityLine = [saved.postalCode, saved.city].filter(Boolean).join(" ");
    const address = [saved.street, cityLine].filter(Boolean).join(", ") || null;
    return {
      name: saved.name,
      address,
      directions: saved.directions,
      description: saved.description ?? null,
      mapsUrl: saved.mapsUrl ?? mapsSearch(address ?? saved.name),
      routeTo: routeDestination(saved),
      customMapsUrl: saved.mapsUrl,
      isHome: saved.isHome,
    };
  }
  // "Kampplaats volgt", "nog te bepalen": not a place yet, so no route.
  if (text?.trim() && !PLACEHOLDER_PLACE.test(text)) {
    return {
      name: text.trim(),
      address: null,
      directions: null,
      description: null,
      mapsUrl: mapsSearch(text.trim()),
      routeTo: text.trim(),
      customMapsUrl: null,
      isHome: false,
    };
  }
  return null;
}

const PLACEHOLDER_PLACE = /\bvolgt\b|nog te bepalen|onbekend|^\?+$/i;

export function mapsSearch(query: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/** The days a series falls on between `from` and `to` (inclusive). */
export function seriesDates(
  first: string,
  rule: Recurrence,
  from: string,
  to: string,
) {
  const last = rule.until && rule.until < to ? rule.until : to;
  const interval = Math.max(1, Math.floor(rule.interval || 1));
  const dates: string[] = [];

  if (rule.freq === "monthly") {
    const firstWeekday = weekday(first);
    const nth = Math.min(Math.ceil(splitDay(first)[2] / 7), 5);
    for (let i = 0; ; i += interval) {
      const monthStart = addMonths(first, i);
      if (monthStart > last) break;
      let day: string;
      if (nth === 5) {
        const monthEnd = addDays(monthStart, daysInMonth(monthStart) - 1);
        day = addDays(monthEnd, -((weekday(monthEnd) - firstWeekday + 7) % 7));
      } else {
        const offset = (firstWeekday - weekday(monthStart) + 7) % 7;
        day = addDays(monthStart, offset + 7 * (nth - 1));
      }
      if (day >= first && day >= from && day <= last) dates.push(day);
    }
    return dates;
  }

  const weekdays =
    rule.weekdays && rule.weekdays.length > 0
      ? rule.weekdays
      : [weekday(first)];
  const firstMonday = mondayOf(first);
  for (
    let day = first > from ? first : from;
    day <= last;
    day = addDays(day, 1)
  ) {
    if (rule.freq === "daily") {
      if (daysBetween(first, day) % interval === 0) dates.push(day);
    } else if (
      weekdays.includes(weekday(day)) &&
      (daysBetween(firstMonday, mondayOf(day)) / 7) % interval === 0
    ) {
      dates.push(day);
    }
  }
  return dates;
}

function oneOffOccurrence(event: EventRecord): Occurrence {
  const firstDay = brusselsDay(event.startDate);
  return {
    key: String(event.id),
    event,
    date: firstDay,
    start: event.startDate,
    end: event.endDate,
    allDay: event.allDay,
    firstDay,
    lastDay: displayLastDay(event.startDate, event.endDate, event.allDay),
    title: event.title,
    place: placeOf(event.savedLocation, event.location),
    cancelled: event.status === "cancelled",
    note: null,
    replacedBy: null,
    replaces: [],
    excluded: { groups: [], ids: [], because: [] },
    isRecurring: false,
    exception: null,
    href: `/kalender/${eventSlug(event)}`,
  };
}

function seriesOccurrence(event: EventRecord, date: string): Occurrence {
  const firstDay = brusselsDay(event.startDate);
  const exception = event.exceptions.find((e) => e.date === date) ?? null;

  let start: Date;
  let end: Date | null;
  if (event.allDay) {
    start = zonedInstant(date);
    const span = event.endDate
      ? daysBetween(firstDay, brusselsDay(event.endDate))
      : 0;
    end = span > 0 ? zonedInstant(addDays(date, span)) : null;
  } else {
    const startTime = exception?.startTime ?? brusselsTime(event.startDate);
    start = zonedInstant(date, startTime);
    if (exception?.endTime) {
      const nextDay = exception.endTime <= startTime;
      end = zonedInstant(nextDay ? addDays(date, 1) : date, exception.endTime);
    } else if (event.endDate) {
      end = new Date(
        start.getTime() + (event.endDate.getTime() - event.startDate.getTime()),
      );
    } else {
      end = null;
    }
  }

  const place =
    exception && (exception.savedLocation ?? exception.location)
      ? placeOf(exception.savedLocation, exception.location)
      : placeOf(event.savedLocation, event.location);

  return {
    key: `${event.id}:${date}`,
    event,
    date,
    start,
    end,
    allDay: event.allDay,
    firstDay: date,
    lastDay: displayLastDay(start, end, event.allDay),
    title: exception?.title?.trim() || event.title,
    place,
    cancelled: event.status === "cancelled" || (exception?.cancelled ?? false),
    note: exception?.note?.trim() || null,
    replacedBy: null,
    replaces: [],
    excluded: {
      groups: [...(exception?.excludedGroups ?? [])],
      ids: [...(exception?.excludedAgeGroupIds ?? [])],
      because: [],
    },
    isRecurring: true,
    exception,
    href: `/kalender/${eventSlug(event)}/${date}`,
  };
}

/**
 * Every occurrence that touches [from, to], sorted by start. Pass all events
 * (not a filtered subset), so replacements are worked out correctly.
 */
export function expandEvents(
  events: EventRecord[],
  { from, to }: { from: string; to: string },
) {
  const oneOffs = events
    .filter((event) => !event.recurrence)
    .map(oneOffOccurrence);

  // One-offs that push yielding series aside on the days they cover.
  const replacing = oneOffs.filter(
    (o) =>
      (o.event.replacesRecurring || o.event.replacesWeekend) &&
      o.event.isPublished &&
      !o.cancelled,
  );

  const series: Occurrence[] = [];
  for (const event of events) {
    if (!event.recurrence) continue;
    const firstDay = brusselsDay(event.startDate);
    const span =
      event.allDay && event.endDate
        ? Math.max(0, daysBetween(firstDay, brusselsDay(event.endDate)))
        : 1;
    for (const date of seriesDates(
      firstDay,
      event.recurrence,
      addDays(from, -span),
      to,
    )) {
      const occurrence = seriesOccurrence(event, date);
      if (event.yieldsToEvents) {
        // An activity for only some afdelingen takes just those out.
        for (const partial of replacing) {
          if (
            partial.event.ageGroups.length > 0 &&
            replacesOn(partial, date) &&
            !coversAudience(partial.event, event)
          ) {
            for (const g of partial.event.ageGroups) {
              if (!occurrence.excluded.ids.includes(g.id)) {
                occurrence.excluded.ids.push(g.id);
                occurrence.excluded.groups.push(g);
              }
            }
            occurrence.excluded.because.push({
              id: partial.event.id,
              title: partial.title,
            });
          }
        }
        const replacement = replacing.find(
          (o) => replacesOn(o, date) && coversAudience(o.event, event),
        );
        if (replacement) {
          occurrence.replacedBy = {
            id: replacement.event.id,
            title: replacement.title,
            date: replacement.firstDay,
            special:
              replacement.event.isSpecialSunday &&
              date >= replacement.firstDay &&
              date <= replacement.lastDay,
          };
          if (!replacement.replaces.includes(occurrence.title)) {
            replacement.replaces.push(occurrence.title);
          }
        }
      }
      series.push(occurrence);
    }
  }

  return [...oneOffs, ...series]
    .filter((o) => o.lastDay >= from && o.firstDay <= to)
    .sort((a, b) => a.start.getTime() - b.start.getTime());
}

/** The Sunday closing the weekend a Friday or Saturday belongs to. */
export function weekendEnd(day: string) {
  const d = weekday(day);
  return d === 5 ? addDays(day, 2) : d === 6 ? addDays(day, 1) : day;
}

/**
 * Whether a one-off pushes a yielding series aside on `date`: on the days it
 * covers, and with `replacesWeekend` also on the rest of that weekend.
 */
export function replacesOn(
  o: Pick<Occurrence, "firstDay" | "lastDay" | "event">,
  date: string,
) {
  if (date < o.firstDay) return false;
  if (date <= o.lastDay) return o.event.replacesRecurring;
  return o.event.replacesWeekend && date <= weekendEnd(o.lastDay);
}

/**
 * A one-off only replaces a series when it is for everyone the series is
 * for: a Speelclub weekend doesn't cancel the Sunday of the older groups.
 */
export function coversAudience(
  replacing: Pick<EventRecord, "ageGroups">,
  series: Pick<EventRecord, "ageGroups">,
) {
  if (replacing.ageGroups.length === 0) return true;
  if (series.ageGroups.length === 0) return false;
  const ids = new Set(replacing.ageGroups.map((g) => g.id));
  return series.ageGroups.every((g) => ids.has(g.id));
}

type GroupRef = Pick<AgeGroupRecord, "id" | "parentId">;

/**
 * Two groups concern the same members: the same group, or a split group and
 * one of its parts (Tito's and Tippers).
 */
export function related(a: GroupRef, b: GroupRef) {
  return a.id === b.id || a.parentId === b.id || b.parentId === a.id;
}

/**
 * Whether an occurrence concerns members of `group`. Events without groups
 * are for everyone. An event for the Tito's shows for the Tippers, and one
 * for the Tippers shows for the Tito's. Excluded afdelingen don't match.
 */
export function isForAgeGroup(
  occurrence: Occurrence,
  group: GroupRef,
  all: AgeGroupRecord[] = [],
) {
  if (
    reaches(occurrence.excluded.ids, group, [
      ...all,
      ...(occurrence.excluded.groups as AgeGroupRecord[]),
    ])
  ) {
    return false;
  }
  const groups = occurrence.event.ageGroups;
  return groups.length === 0 || groups.some((g) => related(g, group));
}

/** Whether a set of group ids reaches `group`, counting a split group's parts. */
function reaches(ids: number[], group: GroupRef, all: GroupRef[]) {
  return ids.some((id) => {
    if (id === group.id) return true;
    const g = all.find((x) => x.id === id);
    return !!g && related(g, group);
  });
}

/**
 * The occurrence as it is for one group: with that group's own hours when
 * the event has them ("Keti's en Aspi's tot 18u").
 */
export function forGroup(
  o: Occurrence,
  group: GroupRef,
  all: AgeGroupRecord[],
): Occurrence {
  if (o.allDay) return o;
  const rule = o.event.groupTimes.find((t) =>
    reaches(t.ageGroupIds, group, all),
  );
  if (!rule) return o;
  const startTime = rule.startTime ?? brusselsTime(o.start);
  const start = zonedInstant(o.firstDay, startTime);
  let end = o.end;
  if (rule.endTime) {
    end = zonedInstant(
      rule.endTime <= startTime ? addDays(o.firstDay, 1) : o.firstDay,
      rule.endTime,
    );
  }
  return { ...o, start, end, lastDay: displayLastDay(start, end, false) };
}

/**
 * A date of the series without it: cancelled, or replaced by an activity
 * (Al Denté). A special Chirozondag (Carnaval) still counts as one.
 */
export function isSundayOff(o: Pick<Occurrence, "cancelled" | "replacedBy">) {
  return o.cancelled || (o.replacedBy !== null && !o.replacedBy.special);
}
