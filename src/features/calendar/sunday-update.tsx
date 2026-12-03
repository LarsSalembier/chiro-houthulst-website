import Link from "next/link";
import {
  formatEventWhen,
  formatExcluded,
  formatPlainDate,
  WEEKDAYS,
} from "./format";
import { weekday } from "./time";
import type { Occurrence } from "./occurrences";

/**
 * Under the Sunday text on the homepage: when the next one is, and which
 * Sundays in the coming weeks are different. Hidden without a Sunday series.
 */
export function SundayUpdate({
  next,
  changes,
}: {
  next: Occurrence | null;
  changes: Occurrence[];
}) {
  if (!next && changes.length === 0) return null;
  return (
    <div className="border-ink/10 mt-8 border-t pt-6 text-lg">
      {next && (
        <p>
          <span className="text-ink-soft">Volgende keer: </span>
          <Link
            href={next.href}
            className="decoration-bordeaux/40 font-semibold underline underline-offset-4"
          >
            {lowerFirst(formatEventWhen(next))}
          </Link>
          {next.note && <span className="text-ink-soft">, {next.note}</span>}.
        </p>
      )}
      {changes.length > 0 && (
        <ul className="text-ink-soft mt-3 space-y-1">
          {changes.map((o) => (
            <li key={o.key}>
              <Link href={o.href} className="hover:text-ink hover:underline">
                {describe(o)}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function describe(o: Occurrence) {
  const date = formatPlainDate(o.date).replace(/ \d{4}$/, "");
  if (o.replacedBy && o.replacedBy.date !== o.date)
    return `Geen Chiro op ${date}: ${o.replacedBy.title} op ${WEEKDAYS[weekday(o.replacedBy.date)]}.`;
  if (o.replacedBy)
    return `Op ${date}: ${o.replacedBy.title}, in plaats van de gewone zondag.`;
  const excluded = formatExcluded(o, []);
  if (!o.cancelled && excluded) return `Op ${date}: ${lowerFirst(excluded)}.`;
  if (o.cancelled)
    return `Geen Chiro op ${date}${o.note ? ` (${o.note.toLowerCase()})` : ""}.`;
  return `Op ${date}: ${o.note}.`;
}

function lowerFirst(text: string) {
  return text.charAt(0).toLowerCase() + text.slice(1);
}
