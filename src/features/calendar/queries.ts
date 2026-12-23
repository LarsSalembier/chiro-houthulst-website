import "server-only";
import { slugify } from "~/lib/slug";
import { rethrowIfUnavailable } from "~/server/db/errors";

import { asc, eq } from "drizzle-orm";
import { cache } from "react";
import {
  compareGroups,
  gradeAge,
  sortGroups,
} from "~/features/age-groups/chiro";
import { cachedContent } from "~/server/cache";
import { db } from "~/server/db/db";
import { ageGroups, events, locations } from "~/server/db/schema";
import {
  expandEvents,
  eventSlug,
  isForAgeGroup,
  isSundayOff,
  type AgeGroupRecord,
  type EventRecord,
  type PlaceRecord,
} from "./occurrences";
import { addDays, addMonths, brusselsDay, brusselsTime, today } from "./time";

/**
 * Events are few (dozens to hundreds), so every view loads them all and
 * expands series in memory. That keeps recurrence logic in one pure module.
 */

const placeColumns = {
  id: true,
  name: true,
  street: true,
  postalCode: true,
  city: true,
  directions: true,
  description: true,
  mapsUrl: true,
  isHome: true,
} as const;

async function loadEvents(where?: { publishedOnly: boolean }) {
  const rows = await db.query.events.findMany({
    where: where?.publishedOnly ? eq(events.isPublished, true) : undefined,
    orderBy: [asc(events.startDate)],
    with: {
      savedLocation: { columns: placeColumns },
      ageGroups: { with: { ageGroup: true } },
      exceptions: { with: { savedLocation: { columns: placeColumns } } },
    },
  });

  return rows.map((row): EventRecord => ({
    id: row.id,
    updatedAt: row.updatedAt,
    title: row.title,
    description: row.description,
    startDate: row.startDate,
    endDate: row.endDate,
    allDay: row.allDay,
    recurrence: row.recurrence,
    yieldsToEvents: row.yieldsToEvents,
    replacesRecurring: row.replacesRecurring,
    replacesWeekend: row.replacesWeekend,
    isSpecialSunday: row.isSpecialSunday,
    status: row.status,
    isPublished: row.isPublished,
    locationId: row.locationId,
    location: row.location,
    savedLocation: row.savedLocation,
    prices: row.prices,
    registration: row.registration,
    registrationInfo: row.registrationInfo,
    registrationUrl: row.registrationUrl,
    signUpDeadline: row.signUpDeadline,
    capacity: row.capacity,
    isFull: row.isFull,
    links: row.links,
    groupTimes: row.groupTimes,
    coverImageUrl: row.coverImageUrl,
    showCover: row.showCover,
    isCamp: row.isCamp,
    ageGroups: row.ageGroups
      .map((link) => toAgeGroupRecord(link.ageGroup))
      .sort(compareGroups),
    exceptions: row.exceptions.map((e) => ({
      date: e.date,
      cancelled: e.cancelled,
      excludedAgeGroupIds: e.excludedAgeGroupIds,
      note: e.note,
      title: e.title,
      startTime: e.startTime,
      endTime: e.endTime,
      locationId: e.locationId,
      location: e.location,
      savedLocation: e.savedLocation,
    })),
  }));
}

function toAgeGroupRecord(
  group: typeof ageGroups.$inferSelect,
): AgeGroupRecord {
  return {
    id: group.id,
    name: group.name,
    color: group.color,
    afdeling: group.afdeling,
    firstGrade: group.firstGrade,
    lastGrade: group.lastGrade,
    description: group.description,
    infoUrl: group.infoUrl,
    photoUrl: group.photoUrl,
    leidingPhotoUrl: group.leidingPhotoUrl,
    badgeUrl: group.badgeUrl,
    mascotName: group.mascotName,
    mascotImageUrl: group.mascotImageUrl,
    leaders: group.leaders,
    active: group.active,
    gender: group.gender,
    parentId: group.parentId,
    order: group.order,
    updatedAt: group.updatedAt,
  };
}

/** Published events only; cached until something changes in beheer. */
export const getPublishedEvents = cache(
  cachedContent("events:published", () => loadEvents({ publishedOnly: true })),
);

/** Everything, drafts included, for beheer. */
export function getAllEventRecords() {
  return loadEvents();
}

/** Every group, active or not (beheer). */
export const getAgeGroups = cache(
  cachedContent("age-groups", async () => {
    const rows = await db
      .select()
      .from(ageGroups)
      .orderBy(asc(ageGroups.order), asc(ageGroups.id));
    return sortGroups(rows.map(toAgeGroupRecord));
  }),
);

export const getLocations = cachedContent(
  "locations",
  async (): Promise<PlaceRecord[]> =>
    db
      .select({
        id: locations.id,
        name: locations.name,
        street: locations.street,
        postalCode: locations.postalCode,
        city: locations.city,
        directions: locations.directions,
        description: locations.description,
        mapsUrl: locations.mapsUrl,
        isHome: locations.isHome,
      })
      .from(locations)
      .orderBy(asc(locations.order), asc(locations.name)),
);

/** The public agenda: everything from today for the coming months. */
export async function getAgenda({
  months = 6,
  group,
}: { months?: number; group?: AgeGroupRecord } = {}) {
  const all = await getPublishedEvents();
  const from = today();
  return expandEvents(all, { from, to: addMonths(from, months) }).filter(
    (o) =>
      // A replaced Chirozondag is shown by the event that replaces it.
      !o.replacedBy && (!group || isForAgeGroup(o, group)),
  );
}

/** One event, or one date of a series, plus the series' next dates. */
/**
 * One event, or one date of a series, plus the series' next dates. Found by
 * slug ("al-dente-2027-02-27"); an old numeric id still resolves, so links
 * shared before slugs keep working (the page redirects them).
 */
/**
 * An old link to an activity whose title or date changed since (its address
 * is made of both): the address it has now. Same title on another day, or
 * the only activity on that day under another title; null when that's not
 * clear-cut, so the link gives a 404 rather than the wrong activity.
 */
export async function findMovedEventSlug(slug: string) {
  const match = /^(.+)-(\d{4}-\d{2}-\d{2})$/.exec(slug);
  if (!match) return null;
  const [, titlePart, day] = match;
  const oneOffs = (await getPublishedEvents()).filter((e) => !e.recurrence);
  const sameTitle = oneOffs.filter((e) => slugify(e.title) === titlePart);
  if (sameTitle.length === 1) return eventSlug(sameTitle[0]!);
  const sameDay = oneOffs.filter((e) => brusselsDay(e.startDate) === day);
  if (sameDay.length === 1) return eventSlug(sameDay[0]!);
  return null;
}

export async function getOccurrence(slugOrId: string, date?: string) {
  const all = await getPublishedEvents();
  const event = /^\d+$/.test(slugOrId)
    ? all.find((e) => e.id === Number(slugOrId))
    : all.find((e) => eventSlug(e) === slugOrId);
  if (!event) return null;
  const id = event.id;

  if (!event.recurrence) {
    const [occurrence] = expandEvents(all, {
      from: brusselsDay(event.startDate),
      to: brusselsDay(event.endDate ?? event.startDate),
    }).filter((o) => o.event.id === id);
    return occurrence ? { occurrence, upcoming: [] } : null;
  }

  const from = today();
  const upcoming = expandEvents(all, { from, to: addMonths(from, 12) }).filter(
    (o) => o.event.id === id,
  );
  if (date) {
    const [occurrence] = expandEvents(all, { from: date, to: date }).filter(
      (o) => o.event.id === id && o.date === date,
    );
    if (!occurrence) return null;
    return { occurrence, upcoming };
  }
  // Without a date, show the next one (or the last one, once the series ended).
  const next =
    upcoming.find((o) => !o.cancelled && !o.replacedBy) ??
    upcoming[0] ??
    expandEvents(all, {
      from: addDays(from, -366),
      to: from,
    })
      .filter((o) => o.event.id === id)
      .at(-1);
  return next ? { occurrence: next, upcoming } : null;
}

/**
 * The next `count` Chirozondagen with Chiro (dates of a published series that
 * yields to other events), in order, one per date. Sundays without Chiro are
 * left out; one taken by an activity (Carnaval) stays.
 */
export async function getNextSundays(count = 3) {
  const all = await getPublishedEvents();
  const from = today();
  const now = new Date();
  return (
    expandEvents(all, { from, to: addDays(from, 26 * 7) })
      .filter((o) => o.isRecurring && o.event.yieldsToEvents)
      // Today's Sunday counts until it's over.
      .filter((o) => o.allDay || (o.end ?? o.start) > now)
      .filter((o, i, list) => list.findIndex((x) => x.date === o.date) === i)
      .filter((o) => !isSundayOff(o))
      .slice(0, count)
  );
}

/**
 * Everything for the subscribable feed, replaced Sundays included: the feed
 * shows a Sunday that moved to another day as "Geen Chiro". From two months
 * back, so what just happened doesn't vanish from people's calendars.
 */
export async function getFeedOccurrences(months = 12) {
  const all = await getPublishedEvents();
  const now = today();
  return expandEvents(all, {
    from: addMonths(now, -2),
    to: addMonths(now, months),
  });
}

/** The groups running this Chirojaar, for the public filter. */
export async function getActiveAgeGroups() {
  return (await getAgeGroups()).filter((g) => g.active);
}

/** The Sunday hours, from the first published series that yields (the Chirozondag). */
export async function getSundayHours() {
  try {
    const all = await getPublishedEvents();
    const series = all.find(
      (e) => e.recurrence && e.yieldsToEvents && !e.allDay,
    );
    if (!series) return null;
    return {
      start: brusselsTime(series.startDate),
      end: series.endDate ? brusselsTime(series.endDate) : null,
    };
  } catch (error) {
    rethrowIfUnavailable(error, "the Sunday hours");
    return null;
  }
}

/** "Vanaf 5 jaar": the age of the youngest group running this year. */
export async function getMinimumAge() {
  try {
    const grades = (await getAgeGroups())
      .filter((g) => g.active && g.firstGrade !== null)
      .map((g) => g.firstGrade!);
    return grades.length > 0 ? gradeAge(Math.min(...grades)) : null;
  } catch (error) {
    rethrowIfUnavailable(error, "the minimum age");
    return null;
  }
}

/** The next (or current) camp in the calendar, for the countdown. */
export async function getNextCamp() {
  try {
    const now = Date.now();
    const camps = (await getPublishedEvents())
      .filter((e) => e.isCamp && e.status !== "cancelled")
      .filter((e) => (e.endDate ?? e.startDate).getTime() >= now - 86400000)
      .sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
    const camp = camps[0];
    if (!camp) return null;
    return {
      start: camp.startDate,
      end: camp.endDate ?? camp.startDate,
      firstDay: brusselsDay(camp.startDate),
      lastDay: brusselsDay(camp.endDate ?? camp.startDate),
      href: `/kalender/${eventSlug(camp)}`,
      description: camp.description,
    };
  } catch (error) {
    rethrowIfUnavailable(error, "the next camp");
    return null;
  }
}
