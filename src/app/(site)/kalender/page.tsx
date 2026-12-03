import { type Metadata } from "next";
import { Container } from "~/components/site/container";
import { LoadError } from "~/components/site/load-error";
import { getAgeGroups, getPublishedEvents } from "~/features/calendar/queries";
import { isDay, today } from "~/features/calendar/time";
import { parseView } from "~/features/calendar/views";
import { findGroup } from "~/features/age-groups/chiro";
import { getSiteSettings } from "~/features/settings/queries";
import { settle } from "~/lib/settle";
import { SITE_URL } from "~/lib/site";
import { PublicCalendar } from "./public-calendar";

export const metadata: Metadata = {
  title: "Kalender",
  description:
    "Alle activiteiten van Chiro Sint-Jan Houthulst: de zondagen, weekends, fuiven en feesten, per afdeling.",
};

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function CalendarPage({ searchParams }: Props) {
  const { afdeling, groep, weergave, datum } = await searchParams;
  const chosen = afdeling ?? groep;
  const [groups, events, settings] = await Promise.all([
    settle(getAgeGroups(), "age groups"),
    settle(getPublishedEvents(), "events"),
    getSiteSettings(),
  ]);
  const groupId = groups.ok
    ? findGroup(
        groups.data.filter((g) => g.active),
        typeof chosen === "string" ? chosen : undefined,
      )?.id
    : undefined;

  return (
    <Container className="pt-10 pb-24 sm:pt-16">
      <h1 className="font-display text-5xl leading-none font-bold tracking-tight sm:text-6xl">
        Kalender
      </h1>
      <p className="text-ink-soft mt-6 max-w-2xl text-lg leading-relaxed sm:text-xl">
        Alles wat er op het programma staat. Kies een afdeling om enkel te zien
        wat voor jouw kind van toepassing is.
      </p>
      {events.ok ? (
        <PublicCalendar
          events={events.data}
          groups={groups.ok ? groups.data : []}
          initialGroupId={groupId ?? null}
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
