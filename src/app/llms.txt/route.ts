import { formatCampDates, formatSundayHours } from "~/content/site";
import { afdelingFacts } from "~/features/age-groups/afdeling-card";
import { groupSlug, runningGroups } from "~/features/age-groups/chiro";
import { formatLongDate } from "~/features/calendar/format";
import { brusselsDay } from "~/features/calendar/time";
import { eventSlug } from "~/features/calendar/occurrences";
import {
  getAgeGroups,
  getMinimumAge,
  getNextCamp,
  getPublishedEvents,
  getSundayHours,
} from "~/features/calendar/queries";
import { getSiteSettings } from "~/features/settings/queries";
import { SITE_URL } from "~/lib/site";

/** Made again hourly, like the pages it sums up. */
export const revalidate = 3600;

/**
 * /llms.txt: the site in short for AI assistants and AI search (the
 * llmstxt.org format: a title, a summary, then sections of links). Made
 * from the same data as the pages, so it says what the site says.
 */
export async function GET() {
  const [settings, hours, minimumAge, groups, events, camp] = await Promise.all(
    [
      getSiteSettings(),
      getSundayHours(),
      getMinimumAge(),
      getAgeGroups(),
      getPublishedEvents(),
      getNextCamp(),
    ],
  );
  const link = (path: string) => `${SITE_URL}${path}`;
  const now = Date.now();
  const upcoming = events
    .filter(
      (e) =>
        !e.recurrence &&
        e.status !== "cancelled" &&
        (e.endDate ?? e.startDate).getTime() >= now,
    )
    .sort((a, b) => a.startDate.getTime() - b.startDate.getTime())
    .slice(0, 8);
  const { home } = settings;

  const facts = [
    `Elke zondag ${formatSundayHours(hours)} is er Chiro, per afdeling${
      minimumAge ? `, voor jongens en meisjes vanaf ${minimumAge} jaar` : ""
    }.`,
    home &&
      `Adres: ${home.name}, ${[home.street, `${home.postalCode} ${home.city}`]
        .filter((part) => part.trim())
        .join(", ")}.`,
    settings.membershipFeeEur > 0 &&
      `Lidgeld: €${settings.membershipFeeEur} per jaar; leden zijn verzekerd via Chirojeugd Vlaanderen.`,
    camp &&
      `Kamp: ${formatCampDates(camp.firstDay.slice(5), camp.lastDay.slice(5))} ${camp.lastDay.slice(0, 4)}.`,
    settings.email && `E-mail: ${settings.email}.`,
  ].filter(Boolean);

  const lines = [
    "# Chiro Sint-Jan Houthulst",
    "",
    "> Jeugdbeweging in Houthulst (België), deel van Chirojeugd Vlaanderen. Elke zondag spelen kinderen en jongeren er per afdeling, met een kamp in de zomer.",
    "",
    ...facts.map((fact) => `- ${fact}`),
    "",
    "## Pagina's",
    "",
    `- [Homepage](${link("/")}): wat een Chirozondag is, de volgende zondagen, het kamp en contact`,
    `- [Kalender](${link("/kalender")}): alle activiteiten, ook te volgen in je eigen agenda`,
    `- [Afdelingen](${link("/afdelingen")}): in welke afdeling je kind zit, per leerjaar`,
    `- [Verzekering](${link("/verzekeringen")}): wat de verzekering dekt en wat je doet bij een ongeval`,
    `- [Verhuur](${link("/tentverhuur")}): tenten huren`,
    "",
    "## Afdelingen",
    "",
    ...runningGroups(groups).map((g) => {
      const { grades } = afdelingFacts(g);
      return `- [${g.name}](${link(`/afdelingen/${groupSlug(g)}`)})${grades ? `: ${grades}` : ""}`;
    }),
    ...(upcoming.length > 0
      ? [
          "",
          "## Binnenkort",
          "",
          ...upcoming.map(
            (e) =>
              `- [${e.title}](${link(`/kalender/${eventSlug(e)}`)}): ${formatLongDate(brusselsDay(e.startDate)).toLowerCase()}`,
          ),
        ]
      : []),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
