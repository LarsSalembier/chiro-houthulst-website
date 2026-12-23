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
import { DateTile } from "./date-tile";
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
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-20">
      <ul className="divide-ink/10 border-ink/10 divide-y border-y">
        {soon.map((o) => (
          <Row key={o.key} occurrence={o} gallery={gallery} />
        ))}
      </ul>
      <div>
        {later.length > 0 && (
          <div className="mb-10">
            <h3 className="font-display text-2xl leading-tight font-bold">
              Verder dit jaar
            </h3>
            <ul className="mt-4 space-y-3 text-lg">
              {later.map((o) => {
                const tile = formatDateTile(o);
                return (
                  <li key={o.key}>
                    <Link
                      href={o.href}
                      className="group flex items-baseline gap-4"
                    >
                      <span className="text-bordeaux w-16 shrink-0 text-base font-semibold tabular-nums">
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
          "group grid grid-cols-[5rem_1fr] items-center gap-4 sm:grid-cols-[5rem_1fr_auto]",
          routine ? "py-3" : "py-4",
        )}
      >
        <DateTile occurrence={o} withMonth />
        <span className="min-w-0">
          <span
            className={cn(
              "block group-hover:underline",
              routine
                ? "text-ink-soft text-lg font-medium"
                : "font-display text-2xl leading-tight font-semibold",
              o.cancelled && "text-ink-soft line-through",
            )}
          >
            {o.title}
          </span>
          {o.cancelled && (
            <span className="text-bordeaux mt-1 block font-medium">
              {formatCancelled(o)}
            </span>
          )}
          {detail && <span className="text-ink-soft mt-1 block">{detail}</span>}
        </span>
        {cover && (
          <Photo
            src={cover}
            alt=""
            width={160}
            height={100}
            sizes="6rem"
            className="hidden aspect-[16/10] w-24 rounded-lg object-cover sm:block"
          />
        )}
      </Link>
    </li>
  );
}
