import Image from "next/image";
import Link from "next/link";
import { CalendarDays, Euro, MapPin } from "lucide-react";
import { photos } from "~/content/site";
import {
  formatDateTile,
  formatEventWhen,
  formatLocation,
  formatPrice,
} from "./format";
import { type UpcomingEvent } from "./queries";

/** Used for events without their own cover photo; same photo per event everywhere. */
const FALLBACK_PHOTOS = [
  photos.zondag,
  photos.vuur,
  photos.spaghetti,
  photos.kampvuur,
  photos.leiding,
];

export function eventCover(event: {
  id: number;
  coverImageUrl: string | null;
}) {
  return (
    event.coverImageUrl ??
    FALLBACK_PHOTOS[event.id % FALLBACK_PHOTOS.length]!.src
  );
}

export function UpcomingEvents({ events }: { events: UpcomingEvent[] }) {
  return (
    <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {events.map((event) => {
        const tile = formatDateTile(event.startDate, event.endDate);
        return (
          <li key={event.id}>
            <Link
              href={`/kalender/${event.id}`}
              className="group flex h-full flex-col rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              <div className="relative aspect-[16/10] overflow-hidden rounded-2xl">
                <Image
                  src={eventCover(event)}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                />
                <div className="bg-paper absolute top-4 left-4 flex flex-col items-center rounded-xl px-3 py-2 leading-none">
                  <span className="font-display text-2xl font-bold">
                    {tile.day}
                  </span>
                  <span className="text-bordeaux mt-1 text-xs font-semibold">
                    {tile.month}
                  </span>
                </div>
              </div>
              <h3 className="font-display decoration-bordeaux/40 mt-5 text-xl leading-tight font-semibold underline-offset-4 group-hover:underline">
                {event.title}
              </h3>
              <dl className="text-ink-soft mt-3 space-y-1.5 text-sm">
                <EventFact icon={CalendarDays} label="Wanneer">
                  {formatEventWhen(event.startDate, event.endDate)}
                </EventFact>
                <EventFact icon={MapPin} label="Waar">
                  {formatLocation(event.location)}
                </EventFact>
                <EventFact icon={Euro} label="Prijs">
                  {formatPrice(event.price)}
                </EventFact>
              </dl>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function EventFact({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof MapPin;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-2">
      <dt className="mt-0.5">
        <Icon className="size-4 shrink-0" aria-hidden="true" />
        <span className="sr-only">{label}</span>
      </dt>
      <dd>{children}</dd>
    </div>
  );
}
