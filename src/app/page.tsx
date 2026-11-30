import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";
import { BrushUnderline } from "~/components/site/brush-underline";
import { ButtonLink } from "~/components/site/button-link";
import { Container } from "~/components/site/container";
import { home, site } from "~/content/site";
import { cn } from "~/lib/cn";
import { settle } from "~/lib/settle";
import { LoadError } from "~/components/site/load-error";
import { UpcomingEvents } from "~/features/calendar/upcoming-events";
import { getAllMainLeaders, getAllVBs } from "./contacts/actions";
import { getUpcomingEvents } from "./actions";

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
  const { hero, facts, sunday, calendar, camp, goodToKnow, tents, contact } =
    home;

  return (
    <>
      {/* Hero */}
      <section>
        <Container className="grid items-center gap-14 pt-10 pb-16 sm:pt-16 lg:grid-cols-[1.05fr_1fr] lg:pt-20 lg:pb-24">
          <div>
            <h1 className="rise font-display text-[clamp(3.25rem,13vw,4.75rem)] leading-[0.95] font-extrabold tracking-tight lg:text-[5.25rem] xl:text-[5.75rem]">
              <span className="whitespace-nowrap">
                {hero.title.lead}{" "}
                <span className="relative inline-block">
                  {hero.title.highlight}
                  <BrushUnderline className="absolute -bottom-2 left-0 h-3 w-full sm:-bottom-3 sm:h-4" />
                </span>
              </span>
              <br />
              {hero.title.tail}
            </h1>
            <p
              className="rise text-ink-soft mt-8 max-w-md text-lg leading-relaxed sm:text-xl"
              style={{ "--rise-delay": "60ms" } as React.CSSProperties}
            >
              {hero.body}
            </p>
            <div
              className="rise mt-9 flex flex-wrap items-center gap-x-4 gap-y-3"
              style={{ "--rise-delay": "120ms" } as React.CSSProperties}
            >
              <ButtonLink href={hero.primaryCta.href} size="xl">
                {hero.primaryCta.label}
              </ButtonLink>
              <ButtonLink
                href={hero.secondaryCta.href}
                variant="text"
                size="lg"
              >
                {hero.secondaryCta.label}
                <ArrowRight
                  className="size-5 transition-transform duration-200 ease-out group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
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

      {/* Facts */}
      <section aria-label="Praktisch">
        <Container>
          <dl className="border-ink/15 grid gap-x-6 gap-y-6 border-y py-8 sm:grid-cols-3">
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt className="text-ink-soft text-sm">{fact.label}</dt>
                <dd className="font-display mt-1 text-lg leading-snug font-semibold sm:text-xl">
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>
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
            <UpcomingEvents events={events.data} />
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
            <h2 className="font-display text-4xl leading-[1.05] font-bold tracking-tight text-balance sm:text-5xl">
              {camp.title}
            </h2>
            <div className="text-bordeaux-soft/85 mt-6 space-y-4 text-lg leading-relaxed">
              {camp.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* Good to know */}
      <section id="goed-om-te-weten" className="py-20 sm:py-28">
        <Container>
          <SectionTitle className="mb-10">{goodToKnow.title}</SectionTitle>
          <div className="grid gap-6 md:grid-cols-3">
            {goodToKnow.items.map((item) => (
              <article
                key={item.id}
                id={item.id}
                className="border-ink/10 flex flex-col rounded-3xl border bg-white/70 px-7 py-6"
              >
                <h3 className="font-display text-2xl leading-tight font-semibold">
                  {item.title}
                </h3>
                <p className="text-ink-soft mt-2.5 leading-relaxed">
                  {item.body}
                </p>
                {"link" in item && (
                  <Link
                    href={item.link.href}
                    {...(item.link.href.startsWith("http")
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                    className="group text-bordeaux mt-auto inline-flex min-h-11 items-center gap-1.5 self-start pt-6 font-medium hover:underline"
                  >
                    {item.link.label}
                    <ArrowRight
                      className="size-4 transition-transform duration-200 ease-out group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                )}
              </article>
            ))}
          </div>
        </Container>
      </section>

      {/* Tents */}
      <section aria-labelledby="tenten-titel" className="pb-20 sm:pb-28">
        <Container>
          <div className="bg-paper-deep grid overflow-hidden rounded-[2rem] lg:grid-cols-2">
            <Image
              src={tents.photo.src}
              alt={tents.photo.alt}
              width={tents.photo.width}
              height={tents.photo.height}
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="aspect-[16/10] h-full w-full object-cover lg:aspect-auto"
            />
            <div className="flex flex-col justify-center px-8 py-8 sm:px-12 sm:py-10">
              <h2
                id="tenten-titel"
                className="font-display text-4xl font-bold tracking-tight sm:text-5xl"
              >
                {tents.title}
              </h2>
              <p className="text-ink-soft mt-5 text-lg leading-relaxed">
                {tents.body}
              </p>
              <div className="mt-8">
                <ButtonLink href={tents.cta.href}>{tents.cta.label}</ButtonLink>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Contact */}
      <section id="contact" className="border-ink/10 border-t py-20 sm:py-28">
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
                <ArrowRight
                  className="size-4 transition-transform duration-200 ease-out group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </ButtonLink>
            </div>
          </div>

          <div className="space-y-6">
            {!mainLeaders.ok || !vbs.ok ? (
              <LoadError message={contact.loadError} />
            ) : (
              <>
                {mainLeaders.data.length > 0 && (
                  <ContactCard
                    title={contact.mainLeadersTitle}
                    people={mainLeaders.data}
                  />
                )}
                {vbs.data.length > 0 && (
                  <ContactCard
                    title={contact.vbsTitle}
                    note={contact.vbsNote}
                    people={vbs.data}
                  />
                )}
              </>
            )}
          </div>
        </Container>
      </section>
    </>
  );
}

function ContactCard({
  title,
  note,
  people,
}: {
  title: string;
  note?: string;
  people: { id: number; name: string; phone: string }[];
}) {
  return (
    <div className="border-ink/10 rounded-3xl border bg-white/70 px-7 py-6">
      <h3 className="font-display text-xl leading-tight font-semibold">
        {title}
      </h3>
      {note && <p className="text-ink-soft mt-1.5 text-sm">{note}</p>}
      <ul className="divide-ink/10 mt-4 divide-y">
        {people.map((person) => (
          <li
            key={person.id}
            className="flex items-center justify-between gap-4 py-3"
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
