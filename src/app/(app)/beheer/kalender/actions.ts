"use server";

import { refreshSite } from "~/server/cache";
import {
  changedMeanwhile,
  rethrowForEditor,
  stillAt,
  type Version,
} from "~/server/concurrency";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import {
  eventInputSchema,
  exceptionSchema,
  inputInstants,
  type EventExceptionInput,
  type EventInput,
} from "~/features/calendar/input";
import { zonedInstant } from "~/features/calendar/time";
import { requireBeheerAccess, type Access } from "~/lib/auth";
import { db } from "~/server/db/db";
import {
  eventAgeGroups,
  eventExceptions,
  events,
  locations,
} from "~/server/db/schema";

/**
 * Who may change an event: the calendar right, or leiding for an event that
 * is only for their own afdeling(en).
 */
function mayEditEvent(access: Access, ageGroupIds: number[]) {
  if (access.canCalendar) return true;
  return (
    ageGroupIds.length > 0 &&
    ageGroupIds.every((id) => access.editableAfdelingIds.includes(id))
  );
}

async function eventGroupIds(id: number) {
  return (
    await db
      .select({ id: eventAgeGroups.ageGroupId })
      .from(eventAgeGroups)
      .where(eq(eventAgeGroups.eventId, id))
  ).map((r) => r.id);
}

async function requireEventRight(eventId: number | null, next?: number[]) {
  const access = await requireBeheerAccess();
  const current = eventId === null ? [] : await eventGroupIds(eventId);
  const ok =
    mayEditEvent(access, next ?? current) &&
    (eventId === null || mayEditEvent(access, current));
  if (!ok) throw new Error("Not allowed to edit this event");
  return access;
}

export type SaveEventResult =
  { ok: true; id: number } | { ok: false; errors: Record<string, string> };

function revalidateCalendar() {
  refreshSite();
}

/**
 * Creates or replaces an event. Every field is written, so clearing a field
 * in the editor clears it in the database too.
 */
export async function saveEvent(
  id: number | null,
  input: EventInput,
  /** The version the editor opened (see concurrency.ts). */
  version?: Version,
): Promise<SaveEventResult> {
  await requireBeheerAccess();

  const parsed = eventInputSchema.safeParse(input);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.join(".") || "form";
      errors[key] ??= issue.message;
    }
    return { ok: false, errors };
  }
  const value = parsed.data;
  try {
    await requireEventRight(id, value.ageGroupIds);
  } catch {
    return {
      ok: false,
      errors: {
        form: "Je mag enkel activiteiten voor je eigen afdeling aanpassen.",
      },
    };
  }
  const { startDate, endDate } = inputInstants(value);
  const facebookLink = value.links.find((l) =>
    /facebook\.|fb\.me/i.test(l.url),
  );

  const row = {
    title: value.title,
    description: value.description,
    startDate,
    endDate,
    allDay: value.allDay,
    recurrence: value.recurrence
      ? {
          ...value.recurrence,
          weekdays:
            value.recurrence.freq === "weekly"
              ? [...new Set(value.recurrence.weekdays ?? [])].sort()
              : undefined,
        }
      : null,
    yieldsToEvents: value.recurrence ? value.yieldsToEvents : false,
    replacesRecurring: value.replacesRecurring,
    replacesWeekend: value.recurrence ? false : value.replacesWeekend,
    isSpecialSunday:
      !value.recurrence && value.replacesRecurring && value.isSpecialSunday,
    status: value.status,
    isPublished: value.isPublished,
    locationId: value.locationId,
    location: value.locationId ? null : value.location,
    prices: value.prices,
    registration: value.registration,
    registrationInfo:
      value.registration === "none" ? null : value.registrationInfo,
    registrationUrl:
      value.registration === "none" ? null : value.registrationUrl,
    signUpDeadline:
      value.registration !== "none" && value.signUpDeadline
        ? zonedInstant(value.signUpDeadline)
        : null,
    capacity: value.registration === "none" ? null : value.capacity,
    isFull: value.registration === "none" ? false : value.isFull,
    links: value.links.map((l) => ({
      label: l.label || "Meer info",
      url: l.url,
    })),
    groupTimes: value.allDay
      ? []
      : value.groupTimes.filter(
          (t) => t.ageGroupIds.length > 0 && (t.startTime || t.endTime),
        ),
    coverImageUrl: value.showCover ? value.coverImageUrl : null,
    showCover: value.showCover,
    isCamp: value.recurrence ? false : value.isCamp,
    // Legacy columns, for older deployments that share this database.
    price: value.prices[0]?.amount ?? null,
    canSignUp: value.registration === "required",
    facebookEventUrl: facebookLink?.url ?? null,
  };

  try {
    const savedId = await db.transaction(async (tx) => {
      // A typed address the user chose to keep becomes a saved location.
      if (!value.locationId && value.newLocation) {
        const [place] = await tx
          .insert(locations)
          .values(value.newLocation)
          .returning({ id: locations.id });
        row.locationId = place!.id;
        row.location = null;
      }
      let eventId: number;
      if (id === null) {
        const [created] = await tx
          .insert(events)
          .values(row)
          .returning({ id: events.id });
        if (!created) throw new Error("Insert returned nothing");
        eventId = created.id;
      } else {
        const [updated] = await tx
          .update(events)
          .set({ ...row, updatedAt: new Date() })
          .where(and(eq(events.id, id), stillAt(events.updatedAt, version)))
          .returning({ id: events.id });
        if (!updated) changedMeanwhile();
        eventId = updated.id;
        await tx.delete(eventAgeGroups).where(eq(eventAgeGroups.eventId, id));
        await tx.delete(eventExceptions).where(eq(eventExceptions.eventId, id));
      }

      const ageGroupIds = [...new Set(value.ageGroupIds)];
      if (ageGroupIds.length > 0) {
        await tx
          .insert(eventAgeGroups)
          .values(ageGroupIds.map((ageGroupId) => ({ eventId, ageGroupId })));
      }

      // Only series have exceptions; drop rows that change nothing.
      const exceptions = value.recurrence
        ? dedupeByDate(value.exceptions).filter(
            (e) =>
              e.cancelled ||
              e.excludedAgeGroupIds.length > 0 ||
              e.note ||
              e.title ||
              e.startTime ||
              e.endTime ||
              e.locationId ||
              e.location,
          )
        : [];
      if (exceptions.length > 0) {
        await tx.insert(eventExceptions).values(
          exceptions.map((e) => ({
            eventId,
            date: e.date,
            cancelled: e.cancelled,
            excludedAgeGroupIds: e.cancelled ? [] : e.excludedAgeGroupIds,
            note: e.note,
            title: e.title,
            startTime: value.allDay ? null : e.startTime,
            endTime: value.allDay ? null : e.endTime,
            locationId: e.locationId,
            location: e.locationId ? null : e.location,
          })),
        );
      }
      return eventId;
    });

    revalidateCalendar();
    return { ok: true, id: savedId };
  } catch (error) {
    rethrowForEditor(error);
    console.error("Error saving event:", error);
    return {
      ok: false,
      errors: { form: "Opslaan mislukt. Probeer het opnieuw." },
    };
  }
}

function dedupeByDate<T extends { date: string }>(rows: T[]) {
  return [...new Map(rows.map((r) => [r.date, r])).values()];
}

export async function deleteEvent(id: number): Promise<void> {
  await requireEventRight(id);

  try {
    await db.delete(events).where(eq(events.id, id));
    revalidateCalendar();
  } catch (error) {
    console.error("Error deleting event:", error);
    throw new Error("Failed to delete event");
  }
}

/** Saves one date of a series (from the calendar's side panel). */
export async function saveException(
  eventId: number,
  input: EventExceptionInput,
) {
  await requireEventRight(eventId);
  const e = exceptionSchema.parse(input);
  const values = {
    eventId,
    date: e.date,
    cancelled: e.cancelled,
    excludedAgeGroupIds: e.cancelled ? [] : e.excludedAgeGroupIds,
    note: e.note,
    title: e.title,
    startTime: e.startTime,
    endTime: e.endTime,
    locationId: e.locationId,
    location: e.locationId ? null : e.location,
  };
  await db
    .insert(eventExceptions)
    .values(values)
    .onConflictDoUpdate({
      target: [eventExceptions.eventId, eventExceptions.date],
      set: { ...values, updatedAt: new Date() },
    });
  await touchEvent(eventId);
  revalidateCalendar();
}

/** One date changed: a newer version of the series (see concurrency.ts). */
async function touchEvent(id: number) {
  await db
    .update(events)
    .set({ updatedAt: new Date() })
    .where(eq(events.id, id));
}

/** Puts one date of a series back to how the series is. */
export async function clearException(eventId: number, date: string) {
  await requireEventRight(eventId);
  await db
    .delete(eventExceptions)
    .where(
      and(
        eq(eventExceptions.eventId, eventId),
        eq(eventExceptions.date, z.string().parse(date)),
      ),
    );
  await touchEvent(eventId);
  revalidateCalendar();
}
