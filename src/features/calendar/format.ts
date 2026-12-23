/**
 * One way to show every event field, used by the cards, the agenda, the
 * detail page and beheer. Everything is in Brussels time.
 */

import {
  birthYears,
  chirojaar,
  formatBirthYears,
  formatGrades,
} from "~/features/age-groups/chiro";
import type { AgeGroupRecord, Occurrence } from "./occurrences";
import { addDays, brusselsDay, brusselsTime, today, weekday } from "./time";
import type { EventPrice, EventRegistration, Recurrence } from "./types";

export { brusselsDay } from "./time";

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
const plainDate = new Intl.DateTimeFormat("nl-BE", {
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
const shortDay = new Intl.DateTimeFormat("nl-BE", {
  day: "numeric",
  timeZone: TIME_ZONE,
});
const shortMonth = new Intl.DateTimeFormat("nl-BE", {
  month: "short",
  timeZone: TIME_ZONE,
});
const monthYear = new Intl.DateTimeFormat("nl-BE", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const euro = new Intl.NumberFormat("nl-BE", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export const WEEKDAYS = [
  "zondag",
  "maandag",
  "dinsdag",
  "woensdag",
  "donderdag",
  "vrijdag",
  "zaterdag",
] as const;

const ORDINALS = ["eerste", "tweede", "derde", "vierde", "laatste"] as const;

const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);
const lowerFirst = (text: string) =>
  text.charAt(0).toLowerCase() + text.slice(1);

/**
 * Server (Node) and browser ship different ICU data, which can differ in
 * spacing. Normalise so server-rendered and hydrated text always match.
 */
const normalizeSpaces = (text: string) => text.replace(/[  ]/g, " ");

/** Noon UTC on a day key, so formatting in Brussels lands on that day. */
const dayInstant = (day: string) => new Date(`${day}T12:00:00Z`);

/** "14u", "14u30" */
export function formatTime(date: Date) {
  return formatClock(brusselsTime(date));
}

/** "14u", "14u30" from "14:30" */
export function formatClock(time: string) {
  const [h, m] = time.split(":") as [string, string];
  return `${Number(h)}u${m === "00" ? "" : m}`;
}

type Timing = Pick<
  Occurrence,
  "start" | "end" | "allDay" | "firstDay" | "lastDay"
>;

/** True when an occurrence's last day is before today (Brussels). */
export function isPast(o: Pick<Occurrence, "lastDay">) {
  return o.lastDay < today();
}

/** "14u – 17u", "21u – 3u", "vanaf 19u", or null for all-day events. */
export function formatTimeRange(o: Timing) {
  if (o.allDay) return null;
  if (!o.end) return `vanaf ${formatTime(o.start)}`;
  return `${formatTime(o.start)} – ${formatTime(o.end)}`;
}

/**
 * "Zaterdag 12 december", "Zaterdag 14 maart, 21u – 3u",
 * "Vrijdag 13 – zondag 15 november" or "Vrijdag 13 november, 19u – zondag 15 november, 11u".
 */
export function formatEventDate(o: Timing, { withYear = false } = {}) {
  const format = withYear ? dayMonthYear : dayMonth;
  const first = dayInstant(o.firstDay);
  const last = dayInstant(o.lastDay);

  if (o.firstDay === o.lastDay) {
    const time = formatTimeRange(o);
    return normalizeSpaces(
      capitalize(`${format.format(first)}${time ? `, ${time}` : ""}`),
    );
  }
  if (!o.allDay && o.end) {
    return normalizeSpaces(
      capitalize(
        `${dayMonth.format(first)}, ${formatTime(o.start)} – ${format.format(last)}, ${formatTime(o.end)}`,
      ),
    );
  }
  // Built from parts (not formatRange) so every runtime prints the same.
  const sameMonth = o.firstDay.slice(0, 7) === o.lastDay.slice(0, 7);
  const from = sameMonth ? weekdayDay.format(first) : dayMonth.format(first);
  return normalizeSpaces(capitalize(`${from} – ${format.format(last)}`));
}

/** Day (or "9–11" for multi-day in one month) and short month for the tile. */
export function formatDateTile(o: Pick<Occurrence, "firstDay" | "lastDay">) {
  const first = dayInstant(o.firstDay);
  const startDay = shortDay.format(first);
  const sameMonth =
    o.lastDay !== o.firstDay &&
    o.firstDay.slice(0, 7) === o.lastDay.slice(0, 7);
  return {
    day: sameMonth
      ? `${startDay}–${shortDay.format(dayInstant(o.lastDay))}`
      : startDay,
    month: shortMonth.format(first).replace(".", ""),
    weekday: WEEKDAYS[weekday(o.firstDay)]!.slice(0, 2),
  };
}

/**
 * The date as people say it: "Vandaag, zaterdag 12 december",
 * "Morgen, …" or "Nu bezig, tot zondag 10 januari"; otherwise the date.
 */
export function formatEventWhen(o: Timing, { withYear = false } = {}) {
  const now = today();
  const date = formatEventDate(o, { withYear });

  if (o.firstDay < now && o.lastDay >= now) {
    return normalizeSpaces(
      `Nu bezig, tot ${dayMonth.format(dayInstant(o.lastDay))}`,
    );
  }
  if (o.firstDay === now) return `Vandaag, ${lowerFirst(date)}`;
  if (o.firstDay === addDays(now, 1)) return `Morgen, ${lowerFirst(date)}`;
  return date;
}

/** "December 2026" */
export function formatMonth(day: string) {
  return capitalize(
    monthYear.format(new Date(`${day.slice(0, 7)}-01T00:00:00Z`)),
  );
}

/** "12 december 2026" */
export function formatPlainDate(day: string) {
  return normalizeSpaces(plainDate.format(dayInstant(day)));
}

/** "Zaterdag 12 december 2026" */
export function formatLongDate(day: string) {
  return normalizeSpaces(capitalize(dayMonthYear.format(dayInstant(day))));
}

/** The place, or "Kampplaats volgt" / "Locatie volgt" while it's unknown. */
export function formatPlaceName(o: Pick<Occurrence, "place" | "event">) {
  return (
    o.place?.name ?? (o.event.isCamp ? "Kampplaats volgt" : "Locatie volgt")
  );
}

export function formatAmount(amount: number) {
  return amount === 0 ? "gratis" : normalizeSpaces(euro.format(amount));
}

/**
 * One line per price, with its note under it: "Gratis", "€ 14",
 * "Toegang: gratis", "Vieruurtje: € 2" + "Of neem je eigen koek en drank mee".
 */
export function formatPriceLines(
  prices: EventPrice[],
): { text: string; note: string | null }[] {
  if (prices.length === 0) return [{ text: "Prijs volgt", note: null }];
  return prices.map((p) => ({
    text: p.label?.trim()
      ? `${p.label.trim()}: ${formatAmount(p.amount)}`
      : capitalize(formatAmount(p.amount)),
    note: p.note?.trim() || null,
  }));
}

/** The same on one line each: "Vieruurtje: € 2 (of neem je eigen …)". */
export function formatPrices(prices: EventPrice[]) {
  return formatPriceLines(prices).map(({ text, note }) =>
    note ? `${text} (${note.charAt(0).toLowerCase()}${note.slice(1)})` : text,
  );
}

export const REGISTRATION_LABELS: Record<EventRegistration, string> = {
  none: "Niet nodig",
  optional: "Graag",
  required: "Verplicht",
};

/** The sign-up line; a deadline that passed closes required sign-ups. */
export function formatRegistration(event: {
  registration: EventRegistration;
  signUpDeadline: Date | null;
  isFull?: boolean;
}) {
  if (event.registration !== "none" && event.isFull) {
    return { text: "Volzet.", open: false };
  }
  const deadline = event.signUpDeadline;
  const closed = deadline !== null && brusselsDay(deadline) < today();
  const by = deadline
    ? `ten laatste op ${normalizeSpaces(dayMonthYear.format(deadline))}`
    : null;
  switch (event.registration) {
    case "none":
      return { text: "Niet nodig.", open: false };
    case "optional":
      if (closed) return { text: "Inschrijven is afgesloten.", open: false };
      return {
        text: by
          ? `Graag vooraf, ${by}.`
          : "Graag vooraf, maar het hoeft niet.",
        open: true,
      };
    case "required":
      if (closed) return { text: "Afgesloten.", open: false };
      return { text: by ? `Verplicht, ${by}.` : "Verplicht.", open: true };
  }
}

/** "Ribbels, Speelclub en Rakwi's", or "Iedereen" without groups. */
export function formatAgeGroups(groups: Pick<AgeGroupRecord, "name">[]) {
  if (groups.length === 0) return "Iedereen";
  const names = groups.map((g) => g.name);
  if (names.length === 1) return names[0]!;
  return `${names.slice(0, -1).join(", ")} en ${names.at(-1)}`;
}

/**
 * "1ste en 2de leerjaar, geboren in 2019–2020" for the current Chirojaar
 * (or the one `day` falls in), or null without school years.
 */
export function formatGroupYears(
  group: Pick<AgeGroupRecord, "firstGrade" | "lastGrade">,
  day = today(),
  { withBirthYears = true } = {},
) {
  const grades = formatGrades(group.firstGrade, group.lastGrade);
  if (!grades) return null;
  if (!withBirthYears) return grades;
  const born = formatBirthYears(
    birthYears(group.firstGrade, group.lastGrade, chirojaar(day)),
  );
  return `${grades}, ${born}`;
}

export const GENDER_LABELS = { boys: "Jongens", girls: "Meisjes" } as const;

/** "Elke zondag", "Om de 2 weken op zaterdag", "Elke eerste zaterdag van de maand". */
export function formatRecurrence(rule: Recurrence, firstDay: string) {
  const interval = Math.max(1, rule.interval);
  let text: string;
  if (rule.freq === "daily") {
    text = interval === 1 ? "Elke dag" : `Om de ${interval} dagen`;
  } else if (rule.freq === "weekly") {
    const days = (rule.weekdays?.length ? rule.weekdays : [weekday(firstDay)])
      .slice()
      .sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7))
      .map((d) => WEEKDAYS[d]!);
    const list =
      days.length === 1
        ? days[0]!
        : `${days.slice(0, -1).join(", ")} en ${days.at(-1)}`;
    text =
      interval === 1 ? `Elke ${list}` : `Om de ${interval} weken op ${list}`;
  } else {
    const nth = Math.min(Math.ceil(Number(firstDay.slice(8, 10)) / 7), 5);
    const day = `${ORDINALS[nth - 1]} ${WEEKDAYS[weekday(firstDay)]}`;
    text =
      interval === 1
        ? `Elke ${day} van de maand`
        : `Om de ${interval} maanden op de ${day}`;
  }
  return rule.until ? `${text}, tot ${formatPlainDate(rule.until)}` : text;
}

/** A label for a link from its address, when none was given. */
export function guessLinkLabel(url: string) {
  const host = safeHost(url);
  if (!host) return "Meer info";
  if (host.includes("facebook.") || host === "fb.me")
    return "Facebook-evenement";
  if (host.includes("tournify")) return "Tournify";
  if (host.includes("instagram.")) return "Instagram";
  if (host.includes("forms.gle") || host.includes("docs.google."))
    return "Formulier";
  if (host.includes("eventbrite") || host.includes("ticket")) return "Tickets";
  return host.replace(/^www\./, "");
}

/** "Inschrijven via Tournify" for a sign-up link on a known site. */
export function registrationCta(url: string) {
  const label = guessLinkLabel(url);
  return ["Tournify", "Formulier", "Tickets"].includes(label)
    ? label === "Tickets"
      ? "Tickets kopen"
      : `Inschrijven via ${label === "Formulier" ? "het formulier" : label}`
    : "Inschrijven";
}

function safeHost(url: string) {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return null;
  }
}

/** "Maximum 40 plaatsen", or null without a limit. */
export function formatCapacity(capacity: number | null) {
  return capacity ? `Maximum ${capacity} plaatsen.` : null;
}

/** ["Keti's en Aspi's: tot 18u"] for the groups with other hours. */
export function formatGroupTimes(
  o: Pick<Occurrence, "event" | "allDay">,
  groups: Pick<AgeGroupRecord, "id" | "name">[],
) {
  if (o.allDay) return [];
  return o.event.groupTimes.flatMap((t) => {
    const names = t.ageGroupIds
      .map((id) => groups.find((g) => g.id === id)?.name)
      .filter((n): n is string => Boolean(n));
    if (names.length === 0 || (!t.startTime && !t.endTime)) return [];
    const who = formatAgeGroups(names.map((name) => ({ name })));
    const when =
      t.startTime && t.endTime
        ? `${formatClock(t.startTime)} – ${formatClock(t.endTime)}`
        : t.endTime
          ? `tot ${formatClock(t.endTime)}`
          : `vanaf ${formatClock(t.startTime!)}`;
    return [`${who}: ${when}`];
  });
}

/**
 * "Geen Chiro voor Ribbels, Speelclub en Rakwi's (weekend)" when a series
 * date isn't for every afdeling, or null.
 */
export function formatExcluded(
  o: Pick<Occurrence, "excluded" | "note">,
  groups: Pick<AgeGroupRecord, "id" | "name">[],
) {
  if (o.excluded.ids.length === 0) return null;
  const known = [...o.excluded.groups, ...groups];
  const names = [
    ...new Set(
      o.excluded.ids
        .map((id) => known.find((g) => g.id === id)?.name)
        .filter((n): n is string => Boolean(n)),
    ),
  ];
  if (names.length === 0) return null;
  const why = o.excluded.because.map((b) => b.title).join(" en ") || o.note;
  return `Geen Chiro voor ${formatAgeGroups(names.map((name) => ({ name })))}${why ? ` (${why})` : ""}`;
}

/**
 * Why a date doesn't happen: "Geen Chiro: Kerstvakantie" for a Chirozondag,
 * "Geannuleerd: …" for an activity.
 */
/**
 * What happens to a date of a series that yields (the Chirozondag): the
 * special Chirozondag it is ("Carnaval"), why there's none ("Geen Chiro:
 * Al Denté op zaterdag", "Geen Chiro: Kerstvakantie"), or nothing special.
 */
export function formatSeriesStatus(
  o: Pick<
    Occurrence,
    "isRecurring" | "note" | "event" | "cancelled" | "replacedBy" | "date"
  >,
): string | null {
  if (o.replacedBy?.special) return o.replacedBy.title;
  if (o.replacedBy) {
    const day =
      o.replacedBy.date !== o.date
        ? ` op ${WEEKDAYS[weekday(o.replacedBy.date)]}`
        : "";
    return `Geen Chiro: ${o.replacedBy.title}${day}`;
  }
  if (o.cancelled) return formatCancelled(o);
  return null;
}

export function formatCancelled(
  o: Pick<Occurrence, "isRecurring" | "note" | "event">,
) {
  const label =
    o.isRecurring && o.event.yieldsToEvents ? "Geen Chiro" : "Geannuleerd";
  return o.note ? `${label}: ${o.note}` : label;
}
