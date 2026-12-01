import { type Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink } from "~/components/site/button-link";
import { Container } from "~/components/site/container";
import { site } from "~/content/site";
import {
  formatEventDate,
  formatEventWhen,
  formatLocation,
  formatPrice,
  formatSignUp,
} from "~/features/calendar/format";
import { getEventById } from "~/features/calendar/queries";
import { eventCover } from "~/features/calendar/upcoming-events";

/** Re-render at most every minute, so edits show up quickly. */
export const revalidate = 60;

type Props = { params: Promise<{ id: string }> };

async function loadEvent(params: Props["params"]) {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) notFound();
  const event = await getEventById(numericId);
  if (!event) notFound();
  return event;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const event = await loadEvent(params);
  return {
    title: event.title,
    description: `${event.title} van Chiro Sint-Jan Houthulst: ${formatEventDate(event.startDate, event.endDate, { withYear: true }).toLowerCase()}, ${formatLocation(event.location)}.`,
  };
}

export default async function EventPage({ params }: Props) {
  const event = await loadEvent(params);

  const facts = [
    {
      label: "Wanneer",
      value: formatEventWhen(event.startDate, event.endDate, {
        withYear: true,
      }),
    },
    { label: "Waar", value: formatLocation(event.location) },
    { label: "Prijs", value: formatPrice(event.price) },
    {
      label: "Inschrijven",
      value: formatSignUp(event.canSignUp, event.signUpDeadline),
    },
  ];

  return (
    <Container className="pt-8 pb-24 sm:pt-12">
      <Link
        href="/#kalender"
        className="text-ink-soft hover:text-ink -my-2 inline-block py-2 text-sm font-medium"
      >
        Terug naar de kalender
      </Link>

      <div className="mt-6 grid gap-12 lg:grid-cols-[1fr_22rem] lg:gap-16">
        <div>
          <h1 className="font-display text-4xl leading-tight font-bold tracking-tight sm:text-5xl">
            {event.title}
          </h1>
          {event.isPast && (
            <p className="text-bordeaux mt-4 font-medium">
              Deze activiteit is voorbij.
            </p>
          )}
          <Image
            src={eventCover(event)}
            alt=""
            width={1440}
            height={900}
            priority
            sizes="(min-width: 1024px) 60vw, 100vw"
            className="shadow-photo mt-8 aspect-[16/10] w-full rounded-[2rem] object-cover"
          />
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
        </div>

        <aside className="lg:pt-2">
          <dl className="divide-ink/10 border-ink/10 divide-y border-y">
            {facts.map((fact) => (
              <div key={fact.label} className="py-4">
                <dt className="text-ink-soft text-sm">{fact.label}</dt>
                <dd className="mt-1 font-medium">{fact.value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8">
            {event.facebookEventUrl ? (
              <ButtonLink href={event.facebookEventUrl} className="w-full">
                Bekijk het evenement op Facebook
              </ButtonLink>
            ) : (
              <ButtonLink
                href={site.socials.facebook}
                variant="secondary"
                className="w-full"
              >
                Volg ons op Facebook
              </ButtonLink>
            )}
          </div>
        </aside>
      </div>
    </Container>
  );
}
