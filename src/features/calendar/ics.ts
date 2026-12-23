import {
  formatCancelled,
  formatExcluded,
  formatPlainDate,
  formatPrices,
  formatSeriesStatus,
  WEEKDAYS,
} from "./format";
import type { Occurrence } from "./occurrences";
import { addDays, weekday } from "./time";

/**
 * iCalendar (RFC 5545) for "Zet in je agenda" and the subscribable feed.
 * Series are written out as single dates, so every calendar app shows the
 * exceptions and replacements exactly like the website:
 *
 * - A Sunday without Chiro becomes an all-day "Geen Chiro: Kerstvakantie"
 *   that doesn't block the afternoon.
 * - A Sunday replaced on the same day is left out: the replacing activity
 *   is in the feed itself. Replaced by something on another day, the Sunday
 *   says so as an all-day "Geen Chiro".
 * - A Sunday without some afdelingen says which in its title.
 * - A cancelled activity stays visible as "Geannuleerd: …". Calendar apps
 *   hide STATUS:CANCELLED in subscribed feeds, so it's never used.
 */

export function toIcs(
  occurrences: Occurrence[],
  { name, siteUrl }: { name: string; siteUrl: string },
) {
  const stamp = icsInstant(new Date());
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Chiro Houthulst//Kalender//NL",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escape(name)}`,
    "X-WR-TIMEZONE:Europe/Brussels",
    "REFRESH-INTERVAL;VALUE=DURATION:PT6H",
    // The same for Outlook, which reads this one.
    "X-PUBLISHED-TTL:PT6H",
  ];

  for (const o of occurrences) {
    const sunday = o.isRecurring && o.event.yieldsToEvents;
    if (o.replacedBy && o.replacedBy.date === o.date) continue;
    const movedTo = o.replacedBy
      ? `${o.replacedBy.title}, op ${WEEKDAYS[weekday(o.replacedBy.date)]} ${formatPlainDate(o.replacedBy.date).replace(/ \d{4}$/, "")}`
      : null;
    // No Chiro that day: a note on the day, not a blocked afternoon.
    const dayOff = Boolean(movedTo) || (o.cancelled && sunday);
    const excluded = o.cancelled ? null : formatExcluded(o, []);

    const summary = movedTo
      ? (formatSeriesStatus(o) ?? "Geen Chiro") // "Geen Chiro: Al Denté op zaterdag"
      : o.cancelled
        ? sunday
          ? formatCancelled(o) // "Geen Chiro: Kerstvakantie"
          : `Geannuleerd: ${o.title}`
        : excluded
          ? `${o.title}, ${lowerFirst(excluded.replace(/ \(.*\)$/, ""))}`
          : o.title;
    const description = [
      movedTo && `In de plaats: ${movedTo}.`,
      excluded,
      o.note,
      dayOff ? null : o.event.description,
      !dayOff && o.event.prices.length > 0
        ? `Prijs: ${formatPrices(o.event.prices).join(", ")}`
        : null,
      `${siteUrl}${o.href}`,
    ]
      .filter(Boolean)
      .join("\n\n");

    lines.push(
      "BEGIN:VEVENT",
      `UID:${o.key.replace(":", "-")}@chirohouthulst.be`,
      `DTSTAMP:${stamp}`,
      ...(o.allDay || dayOff
        ? [
            `DTSTART;VALUE=DATE:${o.firstDay.replaceAll("-", "")}`,
            `DTEND;VALUE=DATE:${addDays(o.lastDay, 1).replaceAll("-", "")}`,
          ]
        : [
            `DTSTART:${icsInstant(o.start)}`,
            `DTEND:${icsInstant(o.end ?? new Date(o.start.getTime() + 60 * 60 * 1000))}`,
          ]),
      `SUMMARY:${escape(summary)}`,
      `DESCRIPTION:${escape(description)}`,
      ...(o.place && !dayOff
        ? [
            `LOCATION:${escape([o.place.name, o.place.address].filter(Boolean).join(", "))}`,
          ]
        : []),
      `URL:${siteUrl}${o.href}`,
      "STATUS:CONFIRMED",
      // Free, not busy: a day off or a cancelled activity takes no time.
      `TRANSP:${dayOff || o.cancelled ? "TRANSPARENT" : "OPAQUE"}`,
      "END:VEVENT",
    );
  }

  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n") + "\r\n";
}

function icsInstant(date: Date) {
  return date
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
}

function escape(text: string) {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

/** Lines longer than 75 octets continue on the next line after a space. */
function fold(line: string) {
  const bytes = new TextEncoder().encode(line);
  if (bytes.length <= 75) return line;
  const parts: string[] = [];
  let current = "";
  let size = 0;
  for (const char of line) {
    const charSize = new TextEncoder().encode(char).length;
    if (size + charSize > (parts.length === 0 ? 75 : 74)) {
      parts.push(current);
      current = "";
      size = 0;
    }
    current += char;
    size += charSize;
  }
  parts.push(current);
  return parts.join("\r\n ");
}

function lowerFirst(text: string) {
  return text.charAt(0).toLowerCase() + text.slice(1);
}
