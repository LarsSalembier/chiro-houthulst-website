import Image from "next/image";
import { ArrowUpRight, MapPin } from "lucide-react";
import { photos } from "~/content/site";

export type UpcomingEvent = {
  id: number;
  title: string;
  startDate: Date;
  location: string | null;
  price: number | null;
  coverImageUrl: string | null;
  facebookEventUrl: string | null;
};

const TIME_ZONE = "Europe/Brussels";

/** Used for events without their own cover photo. */
const FALLBACK_PHOTOS = [photos.zondag, photos.vuur, photos.spaghetti];

const dayFormat = new Intl.DateTimeFormat("nl-BE", {
  day: "numeric",
  timeZone: TIME_ZONE,
});
const monthFormat = new Intl.DateTimeFormat("nl-BE", {
  month: "short",
  timeZone: TIME_ZONE,
});
const fullFormat = new Intl.DateTimeFormat("nl-BE", {
  weekday: "long",
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: TIME_ZONE,
});
const priceFormat = new Intl.NumberFormat("nl-BE", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
});

export function UpcomingEvents({ events }: { events: UpcomingEvent[] }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {events.map((event, index) => (
        <li
          key={event.id}
          className="border-ink/10 flex flex-col overflow-hidden rounded-3xl border bg-white/70"
        >
          <div className="relative aspect-[16/10]">
            <Image
              src={
                event.coverImageUrl ??
                FALLBACK_PHOTOS[index % FALLBACK_PHOTOS.length]!.src
              }
              alt=""
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover"
            />
            <div className="bg-paper absolute top-4 left-4 flex flex-col items-center rounded-2xl px-3 py-2 leading-none shadow-sm">
              <span className="font-display text-2xl font-bold">
                {dayFormat.format(event.startDate)}
              </span>
              <span className="text-bordeaux text-xs font-semibold uppercase">
                {monthFormat.format(event.startDate).replace(".", "")}
              </span>
            </div>
          </div>
          <div className="flex flex-1 flex-col gap-2 px-6 py-5">
            <h3 className="font-display text-xl leading-tight font-semibold">
              {event.title}
            </h3>
            <p className="text-ink-soft text-sm first-letter:uppercase">
              {fullFormat.format(event.startDate)}
            </p>
            {event.location && (
              <p className="text-ink-soft flex items-center gap-1.5 text-sm">
                <MapPin className="size-4 shrink-0" aria-hidden="true" />
                {event.location}
              </p>
            )}
            <div className="mt-auto flex items-baseline justify-between pt-4">
              <span className="text-sm font-medium">
                {event.price === null
                  ? null
                  : event.price === 0
                    ? "Gratis"
                    : priceFormat.format(event.price)}
              </span>
              {event.facebookEventUrl && (
                <a
                  href={event.facebookEventUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group text-bordeaux -m-2 inline-flex min-h-11 items-center gap-1 p-2 text-sm font-medium hover:underline"
                >
                  Meer info
                  <ArrowUpRight
                    className="size-4 transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>
              )}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
