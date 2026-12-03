import { formatCancelled, formatPrices } from "./format";
import type { Occurrence } from "./occurrences";
import { addDays } from "./time";

/**
 * iCalendar (RFC 5545) for "Zet in je agenda" and the subscribable feed.
 * Series are written out as single dates, so every calendar app shows the
 * exceptions and replacements exactly like the website.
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
  ];

  for (const o of occurrences) {
    if (o.replacedBy) continue;
    const description = [
      o.note,
      o.event.description,
      o.event.prices.length > 0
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
      ...(o.allDay
        ? [
            `DTSTART;VALUE=DATE:${o.firstDay.replaceAll("-", "")}`,
            `DTEND;VALUE=DATE:${addDays(o.lastDay, 1).replaceAll("-", "")}`,
          ]
        : [
            `DTSTART:${icsInstant(o.start)}`,
            `DTEND:${icsInstant(o.end ?? new Date(o.start.getTime() + 60 * 60 * 1000))}`,
          ]),
      `SUMMARY:${escape(o.cancelled ? `${formatCancelled(o).split(":")[0]}: ${o.title}` : o.title)}`,
      `DESCRIPTION:${escape(description)}`,
      ...(o.place
        ? [
            `LOCATION:${escape([o.place.name, o.place.address].filter(Boolean).join(", "))}`,
          ]
        : []),
      `URL:${siteUrl}${o.href}`,
      `STATUS:${o.cancelled ? "CANCELLED" : "CONFIRMED"}`,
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
