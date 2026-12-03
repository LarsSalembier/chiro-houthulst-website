import { Photo } from "~/components/site/photo";
import Link from "next/link";
import { coverFor, type GalleryItem } from "~/features/gallery/cover";
import { cn } from "~/lib/cn";
import {
  formatCancelled,
  formatDateTile,
  formatExcluded,
  formatPlaceName,
  formatTimeRange,
} from "./format";
import type { Occurrence } from "./occurrences";

/**
 * The homepage's slice of the calendar, the same data as /kalender: the
 * coming weeks day by day, where a Chirozondag is a quiet line and an
 * activity stands out, then a few activities further ahead.
 */
export function HomeAgenda({
  soon,
  later,
  gallery,
  children,
}: {
  soon: Occurrence[];
  later: Occurrence[];
  gallery: GalleryItem[];
  /** The link to the full calendar, under "Verder dit jaar". */
  children?: React.ReactNode;
}) {
  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-16">
      <ul className="divide-ink/10 border-ink/10 divide-y border-y">
        {soon.map((o) => (
          <Row key={o.key} occurrence={o} gallery={gallery} />
        ))}
      </ul>
      <div>
        {later.length > 0 && (
          <div className="mb-8">
            <h3 className="font-display text-xl leading-tight font-bold">
              Verder dit jaar
            </h3>
            <ul className="mt-3 space-y-2">
              {later.map((o) => {
                const tile = formatDateTile(o);
                return (
                  <li key={o.key}>
                    <Link
                      href={o.href}
                      className="group flex items-baseline gap-4"
                    >
                      <span className="text-bordeaux w-20 shrink-0 text-sm font-semibold tabular-nums">
                        {tile.day} {tile.month}
                      </span>
                      <span className="font-medium group-hover:underline">
                        {o.title}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

function Row({
  occurrence: o,
  gallery,
}: {
  occurrence: Occurrence;
  gallery: GalleryItem[];
}) {
  const tile = formatDateTile(o);
  const routine = o.isRecurring;
  const cover = !routine && !o.cancelled ? coverFor(o.event, gallery) : null;
  const detail = o.cancelled
    ? null
    : [formatTimeRange(o), formatPlaceName(o), formatExcluded(o, []) ?? o.note]
        .filter(Boolean)
        .join(", ");

  return (
    <li>
      <Link
        href={o.href}
        className={cn(
          "group grid grid-cols-[3rem_1fr] items-center gap-4 sm:grid-cols-[3rem_1fr_auto]",
          routine ? "py-2" : "py-3.5",
        )}
      >
        <span className="flex flex-col items-center leading-none">
          <span className="text-ink-soft text-xs">{tile.weekday}</span>
          <span
            className={cn(
              "font-display mt-1 font-bold tabular-nums",
              routine ? "text-lg" : "text-2xl",
            )}
          >
            {tile.day}
          </span>
          <span className="text-bordeaux mt-1 text-xs font-semibold">
            {tile.month}
          </span>
        </span>
        <span className="min-w-0">
          <span
            className={cn(
              "block group-hover:underline",
              routine
                ? "text-ink-soft font-medium"
                : "font-display text-xl leading-tight font-semibold",
              o.cancelled && "text-ink-soft",
            )}
          >
            {o.cancelled ? formatCancelled(o) : o.title}
          </span>
          {detail && (
            <span className="text-ink-soft mt-0.5 block text-sm">{detail}</span>
          )}
        </span>
        {cover && (
          <Photo
            src={cover}
            alt=""
            width={160}
            height={100}
            sizes="5rem"
            className="hidden aspect-[16/10] w-20 rounded-lg object-cover sm:block"
          />
        )}
      </Link>
    </li>
  );
}
