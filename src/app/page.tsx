import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { BrushUnderline } from "~/components/site/brush-underline";
import { ButtonLink } from "~/components/site/button-link";
import { ExternalLink } from "~/components/site/external-link";
import { Container } from "~/components/site/container";
import { home, site } from "~/content/site";
import { cn } from "~/lib/cn";
import { settle } from "~/lib/settle";
import { LoadError } from "~/components/site/load-error";
import { UpcomingEvents } from "~/features/calendar/upcoming-events";
import { CampCountdown } from "~/features/camp/camp-countdown";
import { campCountdown } from "~/features/camp/countdown";
import { getAllMainLeaders, getAllVBs } from "./contacts/actions";
import { getUpcomingEvents } from "~/features/calendar/queries";

function telHref(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

function SectionTitle({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <h2
      className={cn(
        "font-display text-4xl leading-[1.05] font-bold tracking-tight text-balance sm:text-5xl",
        className,
      )}
    >
      {children}
    </h2>
  );
}

/** Re-render at most every minute, so a failed load recovers on its own. */
export const revalidate = 60;

export default async function Home() {
  const [events, mainLeaders, vbs] = await Promise.all([
    settle(getUpcomingEvents(), "upcoming events"),
    settle(getAllMainLeaders(), "main leaders"),
    settle(getAllVBs(), "VBs"),
  ]);
  const { hero, sunday, calendar, camp, goodToKnow, tents, contact } = home;
  const countdown = campCountdown();

  return (
    <>
      {/* Hero */}
      <section>
        <Container className="grid items-center gap-14 pt-10 pb-16 sm:pt-16 lg:grid-cols-[1.05fr_1fr] lg:pt-20 lg:pb-24">
          <div>
            <h1 className="rise font-display text-[clamp(3.25rem,13vw,4.75rem)] leading-[0.95] font-bold tracking-tight lg:text-[5.25rem] xl:text-[5.75rem]">
              <span className="whitespace-nowrap">
                {hero.title.lead}{" "}
                <span className="relative inline-block">
                  {hero.title.highlight}
                  <BrushUnderline className="absolute -bottom-[0.16em] -left-[3%] h-[0.3em] w-[106%]" />
                </span>
              </span>
              <br />
              {hero.title.tail}
            </h1>
            <p
              className="rise text-ink-soft mt-8 max-w-[26rem] text-lg leading-relaxed text-pretty sm:text-xl"
              style={{ "--rise-delay": "60ms" } as React.CSSProperties}
            >
              {hero.body}
            </p>
            <div
              className="rise mt-9 flex flex-wrap items-center gap-x-4 gap-y-3"
              style={{ "--rise-delay": "120ms" } as React.CSSProperties}
            >
              <ButtonLink href={hero.primaryCta.href} size="lg">
                {hero.primaryCta.label}
              </ButtonLink>
              <ButtonLink
                href={hero.secondaryCta.href}
                variant="text"
                size="lg"
              >
                {hero.secondaryCta.label}
              </ButtonLink>
            </div>
          </div>

          <div
            className="rise relative mx-auto w-full max-w-xl lg:max-w-none"
            style={{ "--rise-delay": "90ms" } as React.CSSProperties}
          >
            <Image
              src={hero.photo.src}
              alt={hero.photo.alt}
              width={hero.photo.width}
              height={hero.photo.height}
              priority
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="shadow-photo relative aspect-[4/3] w-full rounded-[2rem] object-cover"
            />
            <div className="bg-bordeaux text-bordeaux-soft font-display shadow-badge absolute -bottom-6 -left-3 flex size-24 -rotate-[8deg] flex-col items-center justify-center rounded-full text-center leading-none sm:-left-6 sm:size-28">
              <span className="text-bordeaux-soft/80 text-sm">
                {hero.badge.top}
              </span>
              <span className="mt-1.5 text-xl font-bold sm:text-2xl">
                {hero.badge.bottom}
              </span>
            </div>
          </div>
        </Container>
      </section>

      {/* Sunday */}
      <section id="zondag" className="py-20 sm:py-28">
        <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <Image
            src={sunday.photo.src}
            alt={sunday.photo.alt}
            width={sunday.photo.width}
            height={sunday.photo.height}
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="shadow-photo aspect-[4/3] w-full rounded-[2rem] object-cover"
          />
          <div>
            <SectionTitle>{sunday.title}</SectionTitle>
            <div className="text-ink-soft mt-6 space-y-4 text-lg leading-relaxed">
              {sunday.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              <p>
                {sunday.photosNote}{" "}
                <ExternalLink href={site.socials.instagram}>
                  {sunday.photosLink}
                </ExternalLink>
                .
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* Calendar */}
      <section id="kalender" className="bg-paper-deep py-20 sm:py-24">
        <Container>
          <SectionTitle className="mb-10">{calendar.title}</SectionTitle>
          {!events.ok ? (
            <LoadError message={calendar.loadError} />
          ) : events.data.length > 0 ? (
            <>
              <UpcomingEvents events={events.data} />
              <p className="text-ink-soft mt-12 text-lg">
                {calendar.news}{" "}
                <ExternalLink href={site.socials.facebook}>
                  {calendar.newsLink}
                </ExternalLink>
                .
              </p>
            </>
          ) : (
            <div className="flex flex-col items-start gap-6">
              <p className="text-ink-soft max-w-xl text-lg">{calendar.empty}</p>
              <ButtonLink href={site.socials.facebook}>
                {calendar.emptyCta}
              </ButtonLink>
            </div>
          )}
        </Container>
      </section>

      {/* Camp */}
      <section
        id="kamp"
        className="bg-bordeaux text-bordeaux-soft py-20 sm:py-28"
      >
        <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="lg:order-2">
            <Image
              src={camp.photo.src}
              alt={camp.photo.alt}
              width={camp.photo.width}
              height={camp.photo.height}
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="aspect-[4/3] w-full rounded-[2rem] object-cover"
            />
          </div>
          <div>
            <h2 className="sr-only">{camp.title}</h2>
            {countdown.kind === "during" ? (
              <p className="font-display text-4xl leading-tight font-bold sm:text-5xl">
                We zijn nu op kamp.
              </p>
            ) : (
              <CampCountdown
                start={countdown.start.toISOString()}
                serverNow={countdown.now}
                days={countdown.days}
              />
            )}
            <div className="text-bordeaux-soft/85 mt-10 space-y-4 text-lg leading-relaxed">
              {camp.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* Good to know: plain rows, not a grid of cards */}
      <section id="goed-om-te-weten" className="py-20 sm:py-28">
        <Container>
          <SectionTitle className="mb-10">{goodToKnow.title}</SectionTitle>
          <dl className="divide-ink/10 border-ink/10 divide-y border-y">
            {goodToKnow.items.map((item) => (
              <div
                key={item.id}
                id={item.id}
                className="grid gap-x-12 gap-y-2 py-8 md:grid-cols-[14rem_1fr]"
              >
                <dt className="font-display text-2xl leading-tight font-semibold">
                  {item.title}
                </dt>
                <dd className="text-ink-soft max-w-2xl text-lg leading-relaxed">
                  {item.body}{" "}
                  {"link" in item &&
                    (item.link.href.startsWith("http") ? (
                      <ExternalLink href={item.link.href}>
                        {item.link.label}
                      </ExternalLink>
                    ) : (
                      <Link
                        href={item.link.href}
                        className="text-bordeaux decoration-bordeaux/40 hover:decoration-bordeaux font-medium underline underline-offset-4"
                      >
                        {item.link.label}
                      </Link>
                    ))}
                </dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {/* Tents */}
      <section aria-labelledby="tenten-titel" className="pb-20 sm:pb-28">
        <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <Image
            src={tents.photo.src}
            alt={tents.photo.alt}
            width={tents.photo.width}
            height={tents.photo.height}
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="shadow-photo aspect-[4/3] w-full rounded-[2rem] object-cover"
          />
          <div>
            <SectionTitle>
              <span id="tenten-titel">{tents.title}</span>
            </SectionTitle>
            <p className="text-ink-soft mt-6 text-lg leading-relaxed">
              {tents.body}
            </p>
            <div className="mt-8">
              <ButtonLink href={tents.cta.href}>{tents.cta.label}</ButtonLink>
            </div>
          </div>
        </Container>
      </section>

      {/* Contact */}
      <section id="contact" className="bg-paper-deep py-20 sm:py-28">
        <Container className="grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
          <div>
            <SectionTitle>{contact.title}</SectionTitle>
            <p className="text-ink-soft mt-6 max-w-md text-lg leading-relaxed">
              {contact.intro}
            </p>
            <ul className="mt-8 space-y-4 text-lg">
              <li className="flex items-start gap-3">
                <Mail
                  className="text-bordeaux mt-1 size-5 shrink-0"
                  aria-hidden="true"
                />
                <a
                  href={`mailto:${site.email}`}
                  className="-my-2 inline-block py-2 hover:underline"
                >
                  {site.email}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin
                  className="text-bordeaux mt-1 size-5 shrink-0"
                  aria-hidden="true"
                />
                <span>
                  {site.address.street}, {site.address.postalCode}{" "}
                  {site.address.city}
                  <span className="text-ink-soft block text-base">
                    {site.address.directions}
                  </span>
                </span>
              </li>
            </ul>
            <div className="mt-8">
              <ButtonLink href={site.address.mapsUrl} variant="secondary">
                {contact.routeLabel}
              </ButtonLink>
            </div>
          </div>

          <div className="space-y-10">
            {!mainLeaders.ok || !vbs.ok ? (
              <LoadError message={contact.loadError} />
            ) : (
              <>
                {mainLeaders.data.length > 0 && (
                  <PeopleList
                    title={contact.mainLeadersTitle}
                    people={mainLeaders.data}
                  />
                )}
                {vbs.data.length > 0 && (
                  <PeopleList title={contact.vbsTitle} people={vbs.data} />
                )}
              </>
            )}
          </div>
        </Container>
      </section>
    </>
  );
}

function PeopleList({
  title,
  note,
  people,
}: {
  title: string;
  note?: string;
  people: { id: number; name: string; phone: string }[];
}) {
  return (
    <div>
      <h3 className="font-display text-xl leading-tight font-semibold">
        {title}
      </h3>
      {note && <p className="text-ink-soft mt-1.5 text-sm">{note}</p>}
      <ul className="divide-ink/10 border-ink/10 mt-4 divide-y border-y">
        {people.map((person) => (
          <li
            key={person.id}
            className="flex items-center justify-between gap-4 py-2"
          >
            <span>{person.name}</span>
            <a
              href={telHref(person.phone)}
              className="text-bordeaux inline-flex min-h-11 items-center gap-2 font-medium whitespace-nowrap hover:underline"
            >
              <Phone className="size-4" aria-hidden="true" />
              {person.phone}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
