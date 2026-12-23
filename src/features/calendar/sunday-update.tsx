import Link from "next/link";
import { formatEventWhen, formatExcluded, formatPlainDate } from "./format";
import type { Occurrence } from "./occurrences";

/**
 * Under the Sunday text on the homepage: "Volgende keer: zondag 24
 * januari." and "Daarna: 31 januari en 7 februari (Carnaval)." Only Sundays
 * with Chiro (see getNextSundays), without hours: those are in the text
 * above. Hidden without a Sunday series.
 */
export function SundayUpdate({ sundays }: { sundays: Occurrence[] }) {
  const [next, ...later] = sundays;
  if (!next) return null;
  return (
    <div className="border-ink/10 mt-8 border-t pt-6 text-lg">
      <p>
        <span className="text-ink-soft">Volgende keer: </span>
        <Link
          href={next.href}
          className="decoration-bordeaux/40 font-semibold underline underline-offset-4"
        >
          {lowerFirst(when(next))}
        </Link>
        <span className="text-ink-soft">{detail(next)}</span>.
      </p>
      {later.length > 0 && (
        <p className="text-ink-soft mt-2">
          Daarna:{" "}
          {later.map((o, i) => (
            <span key={o.key}>
              {i > 0 && (i === later.length - 1 ? " en " : ", ")}
              <Link
                href={o.href}
                className="text-ink decoration-ink/20 hover:decoration-bordeaux underline underline-offset-4"
              >
                {shortDate(o.date)}
              </Link>
              {aside(o) && ` (${aside(o)})`}
            </span>
          ))}
          .
        </p>
      )}
    </div>
  );
}

/** "31 januari" */
function shortDate(day: string) {
  return formatPlainDate(day).replace(/ \d{4}$/, "");
}

/** "Carnaval" when an activity takes the Sunday, or "Ribbels niet". */
function aside(o: Occurrence) {
  if (o.replacedBy) return o.replacedBy.title;
  const excluded = formatExcluded(o, []);
  return excluded ? lowerFirst(excluded) : o.note;
}

/** "Zondag 24 januari" (or "Morgen, zondag 24 januari"), no hours. */
function when(o: Occurrence) {
  return formatEventWhen({ ...o, allDay: true });
}

/** ": Carnaval" when an activity takes the Sunday, or ", Ribbels niet". */
function detail(o: Occurrence) {
  if (o.replacedBy) return `: ${o.replacedBy.title}`;
  const excluded = formatExcluded(o, []);
  const note = excluded ? lowerFirst(excluded) : o.note;
  return note ? `, ${note}` : "";
}

function lowerFirst(text: string) {
  return text.charAt(0).toLowerCase() + text.slice(1);
}
