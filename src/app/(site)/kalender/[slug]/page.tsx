import { type Metadata } from "next";
import { pageMetadata } from "~/lib/metadata";
import { breadcrumbData, eventData } from "~/lib/structured-data";
import { JsonLd } from "~/components/site/json-ld";
import { Photo } from "~/components/site/photo";
import Link from "next/link";
import { cn } from "~/lib/cn";
import { notFound, permanentRedirect } from "next/navigation";
import { ButtonLink } from "~/components/site/button-link";
import { AddToCalendar } from "~/features/calendar/add-to-calendar";
import { SITE_URL } from "~/lib/site";
import { Container } from "~/components/site/container";
import { NavigateMenu } from "~/components/site/navigate-menu";
import { AgeGroupDot } from "~/features/calendar/age-group-dot";
import {
  formatCancelled,
  formatExcluded,
  formatGroupTimes,
  formatGroupYears,
  formatCapacity,
  formatEventDate,
  formatEventWhen,
  formatLongDate,
  formatPlaceName,
  formatPriceLines,
  formatRecurrence,
  formatRegistration,
  formatTimeRange,
  WEEKDAYS,
  isPast,
  registrationCta,
  formatSeriesStatus,
} from "~/features/calendar/format";
import { eventSlug, isSundayOff } from "~/features/calendar/occurrences";
import {
  findMovedEventSlug,
  getAgeGroups,
  getOccurrence,
} from "~/features/calendar/queries";
import { isDay, weekday } from "~/features/calendar/time";
import { coverFor } from "~/features/gallery/cover";
import { getGallery } from "~/features/gallery/queries";

/**
 * Re-render hourly, for what depends on the date (the next Sunday, the
 * camp countdown). Edits show at once anyway, and the data comes from the
 * content cache, so this costs no database queries.
 */
export const revalidate = 3600;

export type Props = {
  params: Promise<{ slug: string; datum?: string }>;
  searchParams: Promise<{ datum?: string | string[] }>;
};

async function load({ params, searchParams }: Props) {
  const [{ slug, datum }, query] = await Promise.all([params, searchParams]);
  const legacyDate = typeof query.datum === "string" ? query.datum : undefined;
  const raw = datum ?? legacyDate;
  if (raw !== undefined && !isDay(raw)) notFound();
  const result = await getOccurrence(slug, raw);
  if (!result) {
    // Renamed or moved since the link was made: to its new address.
    const moved = raw === undefined ? await findMovedEventSlug(slug) : null;
    if (moved && moved !== slug) permanentRedirect(`/kalender/${moved}`);
    notFound();
  }
  // Old links (/kalender/12?datum=…) move to the readable URL.
  if (/^\d+$/.test(slug) || legacyDate) {
    permanentRedirect(result.occurrence.href);
  }
  return result;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { occurrence } = await load(props);
  return pageMetadata({
    title: occurrence.title,
    description: `${occurrence.title} van Chiro Sint-Jan Houthulst: ${formatEventDate(occurrence, { withYear: true }).toLowerCase()}, ${formatPlaceName(occurrence)}.`,
    // One date of a series points to the series itself.
    path: `/kalender/${eventSlug(occurrence.event)}`,
  });
}

export default async function EventPage(props: Props) {
  const [{ occurrence, upcoming }, groups, gallery] = await Promise.all([
    load(props),
    getAgeGroups(),
    getGallery(),
  ]);
  const cover = coverFor(occurrence.event, gallery);
  const { event, place } = occurrence;
  const registration = formatRegistration(event);
  const past = isPast(occurrence);
  const icsHref = `/kalender/${eventSlug(event)}/agenda.ics${occurrence.isRecurring ? `?datum=${occurrence.date}` : ""}`;

  return (
    <Container className="pt-8 pb-24 sm:pt-12">
      {!occurrence.isRecurring && eventData(occurrence, cover) && (
        <JsonLd data={eventData(occurrence, cover)!} />
      )}
      <JsonLd
        data={breadcrumbData([
          { name: "Kalender", path: "/kalender" },
          {
            name: occurrence.title,
            path: `/kalender/${eventSlug(occurrence.event)}`,
          },
        ])}
      />
      <Link
        href="/kalender"
        className="text-ink-soft hover:text-ink -my-2 inline-block py-2 text-sm font-medium"
      >
        Terug naar de kalender
      </Link>

      <div className="mt-6 grid gap-12 lg:grid-cols-[1fr_22rem] lg:gap-16">
        <div>
          <h1
            className={cn(
              "font-display text-4xl leading-tight font-bold tracking-tight sm:text-5xl",
              occurrence.cancelled && "text-ink-soft line-through",
            )}
          >
            {occurrence.title}
          </h1>
          {formatExcluded(occurrence, groups) && !occurrence.cancelled && (
            <p className="text-bordeaux mt-4 text-lg font-medium">
              {formatExcluded(occurrence, groups)}.
            </p>
          )}
          <StatusLine
            cancelledText={formatCancelled(occurrence)}
            past={past}
            cancelled={occurrence.cancelled}
            note={occurrence.note}
            replacedBy={occurrence.replacedBy}
            replaces={occurrence.replaces}
            title={event.title}
            date={occurrence.date}
            special={event.isSpecialSunday}
          />
          {cover && (
            <Photo
              src={cover}
              alt=""
              width={1440}
              height={900}
              priority
              sizes="(min-width: 1024px) 60vw, 100vw"
              className="shadow-photo mt-8 aspect-[16/10] w-full rounded-[2rem] object-cover"
            />
          )}
          <div className="text-ink-soft mt-8 max-w-2xl space-y-4 text-lg leading-relaxed">
            {event.description?.trim() ? (
              event.description.split(/\n{2,}/).map((paragraph) => (
                <p key={paragraph} className="whitespace-pre-line">
                  {paragraph}
                </p>
              ))
            ) : (
              <p>
                Meer uitleg volgt. Het laatste nieuws staat altijd eerst op
                Facebook.
              </p>
            )}
          </div>

          {event.recurrence && upcoming.length > 0 && (
            <section
              aria-labelledby="volgende-data"
              className="mt-14 max-w-2xl"
            >
              <h2
                id="volgende-data"
                className="font-display text-2xl leading-tight font-bold"
              >
                Volgende data
              </h2>
              <ul className="divide-ink/10 border-ink/10 mt-4 divide-y border-y">
                {upcoming.slice(0, 12).map((o) => {
                  const off = isSundayOff(o);
                  return (
                    <li key={o.key}>
                      <Link
                        href={o.href}
                        aria-current={
                          o.key === occurrence.key ? "page" : undefined
                        }
                        className="hover:bg-paper-deep -mx-3 grid gap-x-6 gap-y-0.5 rounded-lg px-3 py-3 aria-[current=page]:font-semibold sm:grid-cols-[14rem_1fr]"
                      >
                        <span
                          className={off ? "text-ink-soft line-through" : ""}
                        >
                          {formatLongDate(o.date)}
                        </span>
                        <span className="text-ink-soft">
                          {formatSeriesStatus(o) ??
                            [
                              o.title !== event.title ? o.title : null,
                              formatTimeRange(o),
                              o.note,
                            ]
                              .filter(Boolean)
                              .join(", ")}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </div>

        <aside className="lg:pt-2">
          <dl className="divide-ink/10 border-ink/10 divide-y border-y">
            <Fact label="Wanneer">
              {formatEventWhen(occurrence, { withYear: true })}
              {event.recurrence && (
                <span className="text-ink-soft block text-sm font-normal">
                  {formatRecurrence(event.recurrence, occurrence.firstDay)}
                </span>
              )}
              {formatGroupTimes(occurrence, groups).map((line) => (
                <span
                  key={line}
                  className="text-ink-soft block text-sm font-normal"
                >
                  {line}
                </span>
              ))}
            </Fact>
            <Fact label="Waar">
              {place ? (
                <>
                  {place.name}
                  {place.address && (
                    <span className="text-ink-soft block text-sm font-normal">
                      {place.address}
                    </span>
                  )}
                  {place.description && (
                    <span className="text-ink-soft block text-sm font-normal">
                      {place.description}
                    </span>
                  )}
                  {place.directions && (
                    <span className="text-ink-soft block text-sm font-normal">
                      {place.directions}
                    </span>
                  )}
                  <NavigateMenu
                    className="mt-3 block"
                    destination={place.routeTo}
                    googleUrl={place.customMapsUrl}
                  />
                </>
              ) : (
                formatPlaceName(occurrence)
              )}
            </Fact>
            <Fact label="Voor wie">
              {event.ageGroups.length === 0 ? (
                "Iedereen"
              ) : (
                <ul className="space-y-1">
                  {event.ageGroups.map((group) => {
                    const years = formatGroupYears(group, occurrence.firstDay);
                    return (
                      <li key={group.id} className="flex items-baseline gap-2">
                        <AgeGroupDot color={group.color} />
                        <span>
                          {group.infoUrl ? (
                            <a
                              href={group.infoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="decoration-bordeaux/40 underline underline-offset-4"
                            >
                              {group.name}
                            </a>
                          ) : (
                            group.name
                          )}
                          {years && (
                            <span className="text-ink-soft block text-sm font-normal">
                              {years}
                            </span>
                          )}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Fact>
            <Fact label="Prijs">
              {formatPriceLines(event.prices).map((line) => (
                <span key={line.text} className="block">
                  {line.text}
                  {line.note && (
                    <span className="text-ink-soft block text-sm font-normal">
                      {line.note}
                    </span>
                  )}
                </span>
              ))}
            </Fact>
            {/* A Chirozondag needs no sign-up: you just come along. */}
            {!(event.recurrence && event.yieldsToEvents) && (
              <Fact label="Inschrijven">
                {registration.text}
                {formatCapacity(event.capacity) && (
                  <span className="text-ink-soft block font-normal">
                    {formatCapacity(event.capacity)}
                  </span>
                )}
                {event.registrationInfo && (
                  <span className="text-ink-soft mt-1 block font-normal whitespace-pre-line">
                    {event.registrationInfo}
                  </span>
                )}
              </Fact>
            )}
          </dl>

          <div className="mt-8 flex flex-col gap-3">
            {!past && registration.open && event.registrationUrl && (
              <ButtonLink href={event.registrationUrl} className="w-full">
                {registrationCta(event.registrationUrl)}
              </ButtonLink>
            )}
            {event.links.map((link) => (
              <ButtonLink
                key={link.url}
                href={link.url}
                variant="secondary"
                className="w-full"
              >
                {link.label}
              </ButtonLink>
            ))}
            {!past && !occurrence.cancelled && (
              <AddToCalendar
                target={{
                  title: occurrence.title,
                  start: occurrence.start,
                  end: occurrence.end,
                  allDay: occurrence.allDay,
                  firstDay: occurrence.firstDay,
                  lastDay: occurrence.lastDay,
                  location: place
                    ? [place.name, place.address].filter(Boolean).join(", ")
                    : null,
                  details: `${SITE_URL}${occurrence.href}`,
                  icsHref,
                }}
              />
            )}
          </div>
        </aside>
      </div>
    </Container>
  );
}

function StatusLine({
  cancelledText,
  past,
  cancelled,
  note,
  replacedBy,
  replaces,
  title,
  date,
  special,
}: {
  /** This activity is a special Chirozondag (isSpecialSunday). */
  special: boolean;
  cancelledText: string;
  title: string;
  date: string;
  past: boolean;
  cancelled: boolean;
  note: string | null;
  replacedBy: {
    id: number;
    title: string;
    date: string;
    special: boolean;
  } | null;
  replaces: string[];
}) {
  let text: React.ReactNode = null;
  if (replacedBy) {
    const link = (
      <Link
        href={`/kalender/${replacedBy.id}`}
        className="underline underline-offset-4"
      >
        {replacedBy.title}
      </Link>
    );
    text = replacedBy.special ? (
      <>
        Deze zondag is het {link}: een speciale {title}.
      </>
    ) : replacedBy.date === date ? (
      <>
        Deze dag is er geen {title}, maar {link}.
      </>
    ) : (
      <>
        Dit weekend is er geen {title}: op {WEEKDAYS[weekday(replacedBy.date)]}{" "}
        is er al {link}.
      </>
    );
  } else if (cancelled) {
    text = `${cancelledText}.`;
  } else if (past) {
    text = "Deze activiteit is voorbij.";
  } else if (note) {
    text = note;
  } else if (replaces.length > 0) {
    text = special
      ? `Een speciale ${replaces.join(" en ")}.`
      : `In plaats van de gewone ${replaces.join(" en ")}.`;
  }
  if (!text) return null;
  return <p className="text-bordeaux mt-4 text-lg font-medium">{text}</p>;
}

function Fact({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="py-4">
      <dt className="text-ink-soft text-sm">{label}</dt>
      <dd className="mt-1 font-medium">{children}</dd>
    </div>
  );
}
