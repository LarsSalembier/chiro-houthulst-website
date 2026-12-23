import { CalendarDateTime, fromDate, toZoned } from "@internationalized/date";

/**
 * Calendar maths in Brussels time, shared by server and browser. Days are
 * "YYYY-MM-DD" strings (they sort and compare as text); times are "HH:MM".
 */

export const TIME_ZONE = "Europe/Brussels";

const dayKeyFormat = new Intl.DateTimeFormat("en-CA", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: TIME_ZONE,
});

/** "2026-12-12" for the Brussels calendar day of an instant. */
export function brusselsDay(date: Date) {
  return dayKeyFormat.format(date);
}

/** "21:30" for the Brussels wall-clock time of an instant. */
export function brusselsTime(date: Date) {
  const zoned = fromDate(date, TIME_ZONE);
  return `${pad(zoned.hour)}:${pad(zoned.minute)}`;
}

export function today() {
  return brusselsDay(new Date());
}

/** The instant of a Brussels day and time (midnight without a time). */
export function zonedInstant(day: string, time = "00:00") {
  const [y, m, d] = splitDay(day);
  const [h, min] = time.split(":").map(Number) as [number, number];
  return toZoned(new CalendarDateTime(y, m, d, h, min), TIME_ZONE).toDate();
}

export function addDays(day: string, days: number) {
  const [y, m, d] = splitDay(day);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

export function addMonths(day: string, months: number) {
  const [y, m] = splitDay(day);
  return new Date(Date.UTC(y, m - 1 + months, 1)).toISOString().slice(0, 10);
}

/** Whole days from `a` to `b` (negative when `b` is earlier). */
export function daysBetween(a: string, b: string) {
  const [ay, am, ad] = splitDay(a);
  const [by, bm, bd] = splitDay(b);
  return Math.round(
    (Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / DAY_MS,
  );
}

/** 0 = Sunday … 6 = Saturday. */
export function weekday(day: string) {
  const [y, m, d] = splitDay(day);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function daysInMonth(day: string) {
  const [y, m] = splitDay(day);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

/** The Monday on or before a day, to count weeks for "every 2 weeks". */
export function mondayOf(day: string) {
  return addDays(day, -((weekday(day) + 6) % 7));
}

export function splitDay(day: string) {
  return day.split("-").map(Number) as [number, number, number];
}

export function isDay(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

export function isTime(value: string) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

const DAY_MS = 24 * 60 * 60 * 1000;

function pad(n: number) {
  return n.toString().padStart(2, "0");
}
