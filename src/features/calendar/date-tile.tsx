import { cn } from "~/lib/cn";
import { formatDateTile } from "./format";
import type { Occurrence } from "./occurrences";

/**
 * The date at the start of an agenda row: the weekday above the day number,
 * left-aligned, with the month on the number's baseline where no month
 * heading says it already ("zo / 27 dec"). The same everywhere a
 * list of dates is shown (homepage, kalender).
 */
export function DateTile({
  occurrence,
  withMonth = false,
  highlight = false,
  className,
}: {
  occurrence: Pick<Occurrence, "firstDay" | "lastDay">;
  /** Where no month heading says it already. */
  withMonth?: boolean;
  /** Today, in bordeaux. */
  highlight?: boolean;
  className?: string;
}) {
  const tile = formatDateTile(occurrence);
  return (
    <span className={cn("flex flex-col leading-none", className)}>
      <span className="text-ink-soft text-sm font-medium">{tile.weekday}</span>
      <span className="mt-1.5 flex items-baseline gap-1.5">
        <span
          className={cn(
            "font-display text-3xl font-bold tabular-nums",
            highlight && "text-bordeaux",
          )}
        >
          {tile.day}
        </span>
        {withMonth && (
          <span className="text-bordeaux text-sm font-semibold">
            {tile.month}
          </span>
        )}
      </span>
    </span>
  );
}
