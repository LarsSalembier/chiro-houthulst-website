import { type Metadata } from "next";
import { pageMetadata } from "~/lib/metadata";
import { Container } from "~/components/site/container";
import { LoadError } from "~/components/site/load-error";
import { getPublishedEvents } from "~/features/calendar/queries";
import { isDay, today } from "~/features/calendar/time";
import { parseView } from "~/features/calendar/views";
import { getSiteSettings } from "~/features/settings/queries";
import { settle } from "~/lib/settle";
import { SITE_URL } from "~/lib/site";
import { PublicCalendar } from "./public-calendar";

export const metadata: Metadata = pageMetadata({
  title: "Kalender",
  description:
    "Alle activiteiten van Chiro Sint-Jan Houthulst: de Chirozondagen, weekends, feesten en het kamp.",
  path: "/kalender",
});

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function CalendarPage({ searchParams }: Props) {
  const { weergave, datum } = await searchParams;
  const [events, settings] = await Promise.all([
    settle(getPublishedEvents(), "events"),
    getSiteSettings(),
  ]);

  return (
    <Container className="pt-10 pb-24 sm:pt-16">
      <h1 className="font-display text-5xl leading-none font-bold tracking-tight sm:text-6xl">
        Kalender
      </h1>
      <p className="text-ink-soft mt-6 max-w-2xl text-lg leading-relaxed sm:text-xl">
        Alles wat er op het programma staat, voor alle afdelingen.
      </p>
      {events.ok ? (
        <PublicCalendar
          events={events.data}
          initialView={parseView(weergave, "maand")}
          initialAnchor={
            typeof datum === "string" && isDay(datum) ? datum : today()
          }
          feedBase={`${SITE_URL}/kalender/agenda.ics`}
          facebookUrl={settings.facebookUrl}
          pdf={
            settings.calendarPdfUrl
              ? {
                  url: settings.calendarPdfUrl,
                  label: settings.calendarPdfLabel || "De jaarkalender",
                }
              : null
          }
        />
      ) : (
        <LoadError
          className="mt-12"
          message="De kalender kon niet geladen worden."
        />
      )}
    </Container>
  );
}
