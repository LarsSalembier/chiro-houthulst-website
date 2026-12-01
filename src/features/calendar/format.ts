/**
 * One way to show every event field, used by the calendar cards and the
 * detail page. Events have dates only (no times), in Brussels time.
 */

const TIME_ZONE = "Europe/Brussels";

const dayMonth = new Intl.DateTimeFormat("nl-BE", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: TIME_ZONE,
});
const dayMonthYear = new Intl.DateTimeFormat("nl-BE", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: TIME_ZONE,
});
const weekdayDay = new Intl.DateTimeFormat("nl-BE", {
  weekday: "long",
  day: "numeric",
  timeZone: TIME_ZONE,
});
const dayKeyFormat = new Intl.DateTimeFormat("en-CA", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: TIME_ZONE,
});
const shortDay = new Intl.DateTimeFormat("nl-BE", {
  day: "numeric",
  timeZone: TIME_ZONE,
});
const shortMonth = new Intl.DateTimeFormat("nl-BE", {
  month: "short",
  timeZone: TIME_ZONE,
});
const euro = new Intl.NumberFormat("nl-BE", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

/**
 * Server (Node) and browser ship different ICU data, which can differ in
 * spacing. Normalise so server-rendered and hydrated text always match.
 */
const normalizeSpaces = (text: string) => text.replace(/[\u00a0\u202f]/g, " ");

/** "2026-12-12" for the Brussels calendar day of a date. */
export function brusselsDay(date: Date) {
  return dayKeyFormat.format(date);
}

/** True when an event's last day is before today (Brussels). */
export function isPastEvent(start: Date, end: Date | null) {
  return brusselsDay(end ?? start) < brusselsDay(new Date());
}

/** "Zaterdag 12 december", or "Vrijdag 8 – zondag 10 januari" for multi-day. */
export function formatEventDate(
  start: Date,
  end: Date | null,
  { withYear = false } = {},
) {
  const format = withYear ? dayMonthYear : dayMonth;
  if (!end || brusselsDay(end) === brusselsDay(start)) {
    return normalizeSpaces(capitalize(format.format(start)));
  }
  // Built from parts (not formatRange) so every runtime prints the same.
  const sameMonth =
    brusselsDay(start).slice(0, 7) === brusselsDay(end).slice(0, 7);
  const from = sameMonth ? weekdayDay.format(start) : dayMonth.format(start);
  return normalizeSpaces(capitalize(`${from} – ${format.format(end)}`));
}

/** Day (or "9–11" for multi-day in one month) and short month for the tile. */
export function formatDateTile(start: Date, end: Date | null = null) {
  const startDay = shortDay.format(start);
  const sameMonth =
    end !== null &&
    brusselsDay(end) !== brusselsDay(start) &&
    brusselsDay(start).slice(0, 7) === brusselsDay(end).slice(0, 7);
  return {
    day: sameMonth ? `${startDay}–${shortDay.format(end)}` : startDay,
    month: shortMonth.format(start).replace(".", ""),
  };
}

function addDays(dayKey: string, days: number) {
  const [y, m, d] = dayKey.split("-").map(Number) as [number, number, number];
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/**
 * The date as people say it: "Vandaag, zaterdag 12 december",
 * "Morgen, …" or "Nu bezig, tot zondag 10 januari"; otherwise the date.
 */
export function formatEventWhen(
  start: Date,
  end: Date | null,
  { withYear = false } = {},
) {
  const today = brusselsDay(new Date());
  const first = brusselsDay(start);
  const last = brusselsDay(end ?? start);
  const date = formatEventDate(start, end, { withYear });

  if (first < today && last >= today && end) {
    return normalizeSpaces(`Nu bezig, tot ${dayMonth.format(end)}`);
  }
  if (first === today)
    return `Vandaag, ${date.charAt(0).toLowerCase()}${date.slice(1)}`;
  if (first === addDays(today, 1)) {
    return `Morgen, ${date.charAt(0).toLowerCase()}${date.slice(1)}`;
  }
  return date;
}

export function formatLocation(location: string | null) {
  return location?.trim() ? location : "Locatie volgt";
}

export function formatPrice(price: number | null) {
  if (price === null) return "Prijs volgt";
  if (price === 0) return "Gratis";
  return normalizeSpaces(euro.format(price));
}

export function formatSignUp(canSignUp: boolean, deadline: Date | null) {
  if (!canSignUp) return "Niet nodig, kom gewoon langs.";
  if (deadline && brusselsDay(deadline) < brusselsDay(new Date())) {
    return "Afgesloten.";
  }
  if (deadline)
    return `Verplicht, ten laatste op ${dayMonthYear.format(deadline)}.`;
  return "Verplicht. Vraag het aan de leiding.";
}
