import Link from "next/link";
import { cn } from "~/lib/cn";
import {
  formatEventWhen,
  formatExcluded,
  formatPlainDate,
  formatTimeRange,
  WEEKDAYS,
} from "./format";
import { weekday } from "./time";
import type { Occurrence } from "./occurrences";

/**
 * Under the Sunday text on the homepage: the next three Chirozondagen in
 * order, each with its hours or why there's no Chiro. Hidden without a
 * Sunday series.
 */
export function SundayUpdate({ sundays }: { sundays: Occurrence[] }) {
  const [next, ...later] = sundays;
  if (!next) return null;
  return (
    <div className="border-ink/10 mt-8 border-t pt-6">
      <p className="text-ink-soft">Volgende Chirozondag</p>
      <SundayLine sunday={next} className="mt-1 text-xl font-semibold" />
      {later.length > 0 && (
        <ul className="text-ink-soft mt-4 space-y-1.5">
          {later.map((o) => (
            <li key={o.key}>
              <SundayLine sunday={o} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function SundayLine({
  sunday,
  className,
}: {
  sunday: Occurrence;
  className?: string;
}) {
  const { date, detail, off } = describe(sunday);
  return (
    <Link href={sunday.href} className={cn("group block", className)}>
      <span className="decoration-bordeaux/40 underline-offset-4 group-hover:underline">
        {date}
      </span>
      {detail && (
        <span className={cn(off && "text-bordeaux font-medium")}>{detail}</span>
      )}
    </Link>
  );
}

/** "Zondag 6 december" + ", 14u – 17u" or ": geen Chiro (kerstvakantie)". */
function describe(o: Occurrence) {
  const date = formatEventWhen({ ...o, allDay: true });
  if (o.replacedBy && o.replacedBy.date !== o.date) {
    const day = formatPlainDate(o.replacedBy.date).replace(/ \d{4}$/, "");
    return {
      date,
      detail: `: geen Chiro, wel ${o.replacedBy.title} op ${WEEKDAYS[weekday(o.replacedBy.date)]} ${day}`,
      off: true,
    };
  }
  if (o.replacedBy)
    return { date, detail: `: ${o.replacedBy.title}`, off: false };
  if (o.cancelled)
    return {
      date,
      detail: `: geen Chiro${o.note ? ` (${o.note.toLowerCase()})` : ""}`,
      off: true,
    };
  const time = formatTimeRange(o);
  const excluded = formatExcluded(o, []);
  const parts = [time, excluded ? lowerFirst(excluded) : o.note].filter(
    Boolean,
  );
  return {
    date,
    detail: parts.length > 0 ? `, ${parts.join(", ")}` : null,
    off: false,
  };
}

function lowerFirst(text: string) {
  return text.charAt(0).toLowerCase() + text.slice(1);
}
