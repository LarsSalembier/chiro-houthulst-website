import { z } from "zod";
import type { EventRecord } from "./occurrences";
import {
  addDays,
  brusselsDay,
  brusselsTime,
  isDay,
  isTime,
  zonedInstant,
} from "./time";

/**
 * What the event editor sends: days and times as Brussels wall-clock strings,
 * converted to instants on the server. Validated on both sides.
 */

const day = z.string().refine(isDay, "Ongeldige datum");
const time = z.string().refine(isTime, "Ongeldig uur");
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullable()
    .transform((v) => (v ? v : null));
const httpUrl = z
  .string()
  .trim()
  .max(2000)
  .refine(
    (v) => /^https?:\/\/\S+\.\S+/.test(v),
    "Geef een volledige link, met https://",
  );

export const recurrenceSchema = z.object({
  freq: z.enum(["daily", "weekly", "monthly"]),
  interval: z.number().int().min(1).max(52),
  weekdays: z.array(z.number().int().min(0).max(6)).max(7).optional(),
  until: day.nullable(),
});

export const exceptionSchema = z.object({
  date: day,
  cancelled: z.boolean(),
  excludedAgeGroupIds: z.array(z.number().int().positive()).max(50),
  note: optionalText(500),
  title: optionalText(100),
  startTime: time.nullable(),
  endTime: time.nullable(),
  locationId: z.number().int().positive().nullable(),
  location: optionalText(255),
});

export const eventInputSchema = z
  .object({
    title: z.string().trim().min(1, "Geef een titel").max(100),
    description: optionalText(10000),
    allDay: z.boolean(),
    startDay: day,
    /** All-day: last day. Timed: the day it ends, when not the same night. */
    endDay: day.nullable(),
    startTime: time.nullable(),
    endTime: time.nullable(),
    recurrence: recurrenceSchema.nullable(),
    yieldsToEvents: z.boolean(),
    replacesRecurring: z.boolean(),
    replacesWeekend: z.boolean(),
    isSpecialSunday: z.boolean(),
    status: z.enum(["confirmed", "cancelled"]),
    isPublished: z.boolean(),
    locationId: z.number().int().positive().nullable(),
    location: optionalText(255),
    /** Also save the typed address as a saved location (optional). */
    newLocation: z
      .object({
        name: z.string().trim().min(1, "Geef de locatie een naam").max(100),
        street: optionalText(255),
        postalCode: optionalText(10),
        city: optionalText(100),
      })
      .nullable()
      .optional(),
    prices: z
      .array(
        z.object({
          label: optionalText(60),
          amount: z.number().min(0).max(100000),
          note: optionalText(120).optional(),
        }),
      )
      .max(10),
    registration: z.enum(["none", "optional", "required"]),
    registrationInfo: optionalText(2000),
    registrationUrl: httpUrl.nullable(),
    signUpDeadline: day.nullable(),
    capacity: z.number().int().min(1).max(100000).nullable(),
    isFull: z.boolean(),
    links: z
      .array(z.object({ label: z.string().trim().max(60), url: httpUrl }))
      .max(10),
    groupTimes: z
      .array(
        z.object({
          ageGroupIds: z.array(z.number().int().positive()).max(50),
          startTime: time.nullable(),
          endTime: time.nullable(),
        }),
      )
      .max(10),
    coverImageUrl: httpUrl.nullable(),
    showCover: z.boolean(),
    isCamp: z.boolean(),
    ageGroupIds: z.array(z.number().int().positive()).max(50),
    exceptions: z.array(exceptionSchema).max(500),
  })
  .superRefine((value, ctx) => {
    if (!value.allDay && !value.startTime) {
      ctx.addIssue({
        code: "custom",
        path: ["startTime"],
        message: "Geef een beginuur",
      });
    }
    if (value.endDay && value.endDay < value.startDay) {
      ctx.addIssue({
        code: "custom",
        path: ["endDay"],
        message: "Het einde ligt voor het begin",
      });
    }
    if (value.recurrence?.until && value.recurrence.until < value.startDay) {
      ctx.addIssue({
        code: "custom",
        path: ["recurrence"],
        message: "De herhaling stopt voor ze begint",
      });
    }
  });

export type EventInput = z.input<typeof eventInputSchema>;
export type EventExceptionInput = z.input<typeof exceptionSchema>;

/** Start and end instants for a validated input. */
export function inputInstants(
  input: Pick<
    EventInput,
    "allDay" | "startDay" | "endDay" | "startTime" | "endTime"
  >,
) {
  if (input.allDay) {
    return {
      startDate: zonedInstant(input.startDay),
      endDate:
        input.endDay && input.endDay > input.startDay
          ? zonedInstant(input.endDay)
          : null,
    };
  }
  const startTime = input.startTime ?? "00:00";
  const startDate = zonedInstant(input.startDay, startTime);
  if (!input.endTime) return { startDate, endDate: null };
  const endDay =
    input.endDay && input.endDay > input.startDay
      ? input.endDay
      : input.endTime <= startTime
        ? addDays(input.startDay, 1)
        : input.startDay;
  return { startDate, endDate: zonedInstant(endDay, input.endTime) };
}

export function emptyEventInput(startDay: string): EventInput {
  return {
    title: "",
    description: null,
    allDay: true,
    startDay,
    endDay: null,
    startTime: null,
    endTime: null,
    recurrence: null,
    yieldsToEvents: false,
    replacesRecurring: true,
    replacesWeekend: false,
    isSpecialSunday: false,
    status: "confirmed",
    isPublished: true,
    locationId: null,
    location: null,
    prices: [],
    registration: "none",
    registrationInfo: null,
    registrationUrl: null,
    signUpDeadline: null,
    capacity: null,
    isFull: false,
    links: [],
    groupTimes: [],
    coverImageUrl: null,
    showCover: true,
    isCamp: false,
    ageGroupIds: [],
    exceptions: [],
  };
}

/** The editor's starting point for an existing event. */
export function eventToInput(event: EventRecord): EventInput {
  const startDay = brusselsDay(event.startDate);
  const endDay = event.endDate ? brusselsDay(event.endDate) : null;
  const startTime = event.allDay ? null : brusselsTime(event.startDate);
  const endTime =
    event.allDay || !event.endDate ? null : brusselsTime(event.endDate);
  // A night that ends the next morning needs no separate end day.
  const overnight =
    !event.allDay &&
    endDay !== null &&
    endTime !== null &&
    startTime !== null &&
    endDay === addDays(startDay, 1) &&
    endTime <= startTime;
  return {
    title: event.title,
    description: event.description,
    allDay: event.allDay,
    startDay,
    endDay: endDay && endDay !== startDay && !overnight ? endDay : null,
    startTime,
    endTime,
    recurrence: event.recurrence,
    yieldsToEvents: event.yieldsToEvents,
    replacesRecurring: event.replacesRecurring,
    replacesWeekend: event.replacesWeekend,
    isSpecialSunday: event.isSpecialSunday,
    status: event.status,
    isPublished: event.isPublished,
    locationId: event.locationId,
    location: event.location,
    prices: event.prices,
    registration: event.registration,
    registrationInfo: event.registrationInfo,
    registrationUrl: event.registrationUrl,
    signUpDeadline: event.signUpDeadline
      ? brusselsDay(event.signUpDeadline)
      : null,
    capacity: event.capacity,
    isFull: event.isFull,
    links: event.links,
    groupTimes: event.groupTimes,
    coverImageUrl: event.coverImageUrl,
    showCover: event.showCover,
    isCamp: event.isCamp,
    ageGroupIds: event.ageGroups.map((g) => g.id),
    exceptions: event.exceptions.map((e) => ({
      date: e.date,
      cancelled: e.cancelled,
      excludedAgeGroupIds: e.excludedAgeGroupIds,
      note: e.note,
      title: e.title,
      startTime: e.startTime,
      endTime: e.endTime,
      locationId: e.locationId,
      location: e.location,
    })),
  };
}
