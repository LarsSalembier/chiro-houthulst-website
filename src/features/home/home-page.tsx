import { Photo } from "~/components/site/photo";
import Link from "next/link";
import { CalendarDays, Mail, MapPin, Phone } from "lucide-react";
import { BrushUnderline } from "~/components/site/brush-underline";
import { ButtonLink } from "~/components/site/button-link";
import { telHref } from "~/components/site/contact-list";
import { ExternalLink } from "~/components/site/external-link";
import { NavigateMenu } from "~/components/site/navigate-menu";
import { Container } from "~/components/site/container";
import { formatCampDates, homeCopy } from "~/content/site";
import { cn } from "~/lib/cn";
import { routeDestination } from "~/lib/route";
import { settle } from "~/lib/settle";
import { LoadError } from "~/components/site/load-error";
import { HomeAgenda } from "~/features/calendar/home-agenda";
import { addDays, today } from "~/features/calendar/time";
import { CampCountdown } from "~/features/camp/camp-countdown";
import {
  DEFAULT_CAMP,
  campCountdown,
  campDays,
} from "~/features/camp/countdown";
import { ContactPeople } from "~/features/people/contact-people";
import {
  getMinimumAge,
  getNextCamp,
  getSundayHours,
  getNextSundays,
  getAgenda,
} from "~/features/calendar/queries";
import { SundayUpdate } from "~/features/calendar/sunday-update";
import { getSiteSettings } from "~/features/settings/queries";
import { getGallery } from "~/features/gallery/queries";
import { PhotoStrip } from "~/components/site/photo-strip";
import { TentPlaceholder } from "~/features/tents/tent-placeholder";
import {
  EditPhoto,
  EditText,
  PhotoPlaceholder,
} from "~/components/edit/editable";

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

/**
 * The homepage. The public page renders it as is; Websitebeheer renders the
 * same page inside the editor, where the texts and photos become editable.
 */
export async function HomePage() {
  const [settings, events, sundays, sundayHours, minimumAge] =
    await Promise.all([
      getSiteSettings(),
      settle(getAgenda({ months: 12 }), "agenda"),
      settle(getNextSundays(), "next sundays"),
      getSundayHours(),
      getMinimumAge(),
    ]);
  const [gallery, nextCamp] = await Promise.all([getGallery(), getNextCamp()]);
  const { home } = settings;
  const { hero, sunday, calendar, camp, goodToKnow, tents, contact } = homeCopy(
    {
      ...settings,
      sundayHours,
      minimumAge,
      // The camp is the activity marked as camp in the calendar.
      camp: nextCamp
        ? {
            start: nextCamp.firstDay.slice(5),
            end: nextCamp.lastDay.slice(5),
            description: nextCamp.description,
          }
        : null,
    },
  );
  // The coming four weeks day by day, then what's further ahead.
  const horizon = addDays(today(), 27);
  const agenda = events.ok ? events.data : [];
  const soon = agenda.filter((o) => o.firstDay <= horizon);
  const later = agenda
    .filter((o) => o.firstDay > horizon && !o.isRecurring && !o.cancelled)
    .slice(0, 3);

  // "20 tot en met 30 juli 2027": the camp in the calendar, else 20 July.
  const { firstDay: campFirst, lastDay: campLast } =
    nextCamp ?? campDays(DEFAULT_CAMP, today());
  const campDates = `${formatCampDates(campFirst.slice(5), campLast.slice(5))} ${campLast.slice(0, 4)}`;

  const countdown = campCountdown(
    nextCamp ? { start: nextCamp.start, end: nextCamp.end } : DEFAULT_CAMP,
  );

  return (
    <>
      {/* Hero */}
      <section>
        <Container className="grid items-center gap-14 pt-10 pb-16 sm:pt-16 lg:grid-cols-[1.05fr_1fr] lg:pt-20 lg:pb-24">
          <div>
            <h1 className="rise font-display text-[clamp(3.25rem,13vw,4.75rem)] leading-[0.95] font-bold tracking-tight lg:text-[5.25rem] xl:text-[5.75rem]">
              <span className="whitespace-nowrap">
                <EditText field="heroLead" label="Begin van de titel">
                  {hero.title.lead}
                </EditText>{" "}
                <span className="relative inline-block">
                  <EditText
                    field="heroHighlight"
                    label="Woord met penseelstreep"
                  >
                    {hero.title.highlight}
                  </EditText>
                  <BrushUnderline className="absolute -bottom-[0.16em] -left-[3%] h-[0.3em] w-[106%]" />
                </span>
              </span>
              <br />
              <EditText field="heroTail" label="Tweede regel">
                {hero.title.tail}
              </EditText>
            </h1>
            <p
              className="rise text-ink-soft mt-8 max-w-[26rem] text-lg leading-relaxed text-pretty sm:text-xl"
              style={{ "--rise-delay": "60ms" } as React.CSSProperties}
            >
              <EditText
                field="heroBody"
                label="Tekst bovenaan"
                multiline
                hint="{uren} wordt de uren van de Chirozondag"
              >
                {hero.body}
              </EditText>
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
            <EditPhoto field="heroPhoto" initial={settings.heroPhoto}>
              {hero.photo ? (
                <Photo
                  src={hero.photo.src}
                  alt={hero.photo.alt}
                  width={hero.photo.width}
                  height={hero.photo.height}
                  priority
                  sizes="(min-width: 1024px) 45vw, 100vw"
                  className="shadow-photo relative aspect-[4/3] w-full rounded-[2rem] object-cover"
                />
              ) : (
                <PhotoPlaceholder className="shadow-photo relative aspect-[4/3] w-full rounded-[2rem]" />
              )}
            </EditPhoto>
          </div>
        </Container>
      </section>

      {/* Sunday */}
      <section id="zondag" className="pt-4 pb-20 sm:pb-28">
        <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <EditPhoto
            field="sundayPhoto"
            initial={settings.sundayPhoto}
            className="hidden lg:block"
          >
            {sunday.photo ? (
              <Photo
                src={sunday.photo.src}
                alt={sunday.photo.alt}
                width={sunday.photo.width}
                height={sunday.photo.height}
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="shadow-photo hidden aspect-[4/3] w-full rounded-[2rem] object-cover lg:block"
              />
            ) : (
              <PhotoPlaceholder className="shadow-photo hidden aspect-[4/3] w-full rounded-[2rem] lg:block" />
            )}
          </EditPhoto>
          <div>
            <SectionTitle>
              <EditText field="sundayTitle" label="Titel zondag">
                {sunday.title}
              </EditText>
            </SectionTitle>
            <div className="text-ink-soft mt-6 space-y-4 text-lg leading-relaxed">
              <EditText
                field="sundayText"
                label="Tekst zondag"
                multiline
                hint="Een lege regel begint een nieuwe alinea"
              >
                {sunday.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </EditText>
            </div>
            {sundays.ok && <SundayUpdate sundays={sundays.data} />}
          </div>
        </Container>
      </section>

      {/* Photos */}
      {gallery.some((p) => p.inStrip) && (
        <section aria-labelledby="fotos-titel" className="pb-20 sm:pb-28">
          <Container>
            <h2 id="fotos-titel" className="sr-only">
              Foto&apos;s uit de Chiro
            </h2>
            <PhotoStrip
              photos={gallery.filter((p) => p.inStrip)}
              label="Foto's uit de Chiro"
            />
          </Container>
        </section>
      )}

      {/* Calendar */}
      <section id="kalender" className="bg-paper-deep py-16 sm:py-20">
        <Container>
          <SectionTitle className="mb-8">{calendar.title}</SectionTitle>
          {!events.ok ? (
            <LoadError message={calendar.loadError} />
          ) : soon.length + later.length > 0 ? (
            <HomeAgenda soon={soon} later={later} gallery={gallery}>
              <ButtonLink href="/kalender" variant="secondary">
                {calendar.fullCalendar}
              </ButtonLink>
              {settings.facebookUrl && (
                <p className="text-ink-soft mt-6">
                  {calendar.news}{" "}
                  <ExternalLink href={settings.facebookUrl}>
                    {calendar.newsLink}
                  </ExternalLink>
                  .
                </p>
              )}
            </HomeAgenda>
          ) : (
            <div className="flex flex-col items-start gap-6">
              <p className="text-ink-soft max-w-xl text-lg">{calendar.empty}</p>
              <div className="flex flex-wrap gap-3">
                <ButtonLink href="/kalender">
                  {calendar.fullCalendar}
                </ButtonLink>
                {settings.facebookUrl && (
                  <ButtonLink href={settings.facebookUrl} variant="secondary">
                    {calendar.emptyCta}
                  </ButtonLink>
                )}
              </div>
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
            <EditPhoto field="campPhoto" initial={settings.campPhoto}>
              {camp.photo ? (
                <Photo
                  src={camp.photo.src}
                  alt={camp.photo.alt}
                  width={camp.photo.width}
                  height={camp.photo.height}
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="aspect-[4/3] w-full rounded-[2rem] object-cover"
                />
              ) : (
                <PhotoPlaceholder className="aspect-[4/3] w-full rounded-[2rem]" />
              )}
            </EditPhoto>
          </div>
          <div>
            {/* Counts down, and switches to "we zijn op kamp" at departure. */}
            <CampCountdown
              start={countdown.start.toISOString()}
              lastDay={countdown.lastDay}
              serverNow={countdown.now}
              instagramUrl={settings.instagramUrl || null}
              facebookUrl={settings.facebookUrl || null}
            />
            {/* When, on its own line instead of inside the text. */}
            <p className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-lg">
              <span className="inline-flex items-center gap-2 font-semibold">
                <CalendarDays className="size-5" aria-hidden="true" />
                {campDates}
              </span>
              {nextCamp && (
                <Link
                  href={nextCamp.href}
                  className="text-bordeaux-soft/85 hover:text-bordeaux-soft underline underline-offset-4"
                >
                  Meer over het kamp
                </Link>
              )}
            </p>
            <div className="text-bordeaux-soft/85 mt-10 space-y-4 text-lg leading-relaxed">
              <EditText
                field="campText"
                label="Tekst kamp"
                multiline
                hint="De data van het kamp staan er vanzelf boven"
              >
                {camp.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </EditText>
              {/* From the camp activity in the calendar. */}
              {camp.more.map((paragraph) => (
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
                  <EditText field={item.field} label={item.title} multiline>
                    {item.body}
                  </EditText>{" "}
                  {item.link &&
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
          <EditPhoto field="tentsPhoto" initial={settings.tentsPhoto}>
            {tents.photo ? (
              <Photo
                src={tents.photo.src}
                alt={tents.photo.alt}
                width={tents.photo.width}
                height={tents.photo.height}
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="shadow-photo aspect-[4/3] w-full rounded-[2rem] object-cover"
              />
            ) : (
              <TentPlaceholder className="aspect-[4/3] w-full rounded-[2rem]" />
            )}
          </EditPhoto>
          <div>
            <SectionTitle>
              <span id="tenten-titel">
                <EditText field="tentsTitle" label="Titel verhuur">
                  {tents.title}
                </EditText>
              </span>
            </SectionTitle>
            <p className="text-ink-soft mt-6 text-lg leading-relaxed">
              <EditText field="tentsText" label="Tekst verhuur" multiline>
                {tents.body}
              </EditText>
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
              <EditText
                field="contactIntro"
                label="Inleiding contact"
                multiline
              >
                {contact.intro}
              </EditText>
            </p>
            <ul className="mt-8 space-y-4 text-lg">
              {settings.email && (
                <li className="flex items-start gap-3">
                  <Mail
                    className="text-bordeaux mt-1 size-5 shrink-0"
                    aria-hidden="true"
                  />
                  <a
                    href={`mailto:${settings.email}`}
                    className="-my-2 inline-block py-2 hover:underline"
                  >
                    {settings.email}
                  </a>
                </li>
              )}
              {settings.phone && (
                <li className="flex items-start gap-3">
                  <Phone
                    className="text-bordeaux mt-1 size-5 shrink-0"
                    aria-hidden="true"
                  />
                  <a
                    href={telHref(settings.phone)}
                    className="-my-2 inline-block py-2 hover:underline"
                  >
                    {settings.phone}
                  </a>
                </li>
              )}
              {home && (
                <li className="flex items-start gap-3">
                  <MapPin
                    className="text-bordeaux mt-1 size-5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    <span className="block font-semibold">{home.name}</span>
                    {home.street && <>{home.street}, </>}
                    {home.postalCode} {home.city}
                    {home.directions && (
                      <span className="text-ink-soft mt-1 block text-base">
                        {home.directions}
                      </span>
                    )}
                    <NavigateMenu
                      className="mt-4 block"
                      destination={routeDestination(home)}
                      googleUrl={home.mapsUrl}
                    />
                  </span>
                </li>
              )}
            </ul>
          </div>

          <div className="space-y-10">
            <ContactPeople roles={settings.contactRoles} />
          </div>
        </Container>
      </section>
    </>
  );
}
