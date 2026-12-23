import { type Metadata } from "next";
import { pageMetadata } from "~/lib/metadata";
import { Container } from "~/components/site/container";
import { ExternalLink } from "~/components/site/external-link";
import { LoadError } from "~/components/site/load-error";
import { AfdelingCard } from "~/features/age-groups/afdeling-card";
import {
  BADGE_CREDIT,
  chirojaar,
  isOfficialBadge,
  formatChirojaar,
  runningGroups,
} from "~/features/age-groups/chiro";
import { getAgeGroups } from "~/features/calendar/queries";
import { today } from "~/features/calendar/time";
import { settle } from "~/lib/settle";

export const metadata: Metadata = pageMetadata({
  title: "Afdelingen",
  description:
    "In welke afdeling zit je kind? De afdelingen van Chiro Sint-Jan Houthulst, per leerjaar.",
  path: "/afdelingen",
});

/**
 * Re-render hourly, for what depends on the date (the next Sunday, the
 * camp countdown). Edits show at once anyway, and the data comes from the
 * content cache, so this costs no database queries.
 */
export const revalidate = 3600;

export default async function AfdelingenPage() {
  const groups = await settle(getAgeGroups(), "age groups");
  const year = chirojaar(today());

  // What runs this year: the whole afdeling, or its halves when split.
  const shown = groups.ok ? runningGroups(groups.data) : [];

  return (
    <Container className="pt-10 pb-24 sm:pt-16">
      <h1 className="font-display text-5xl leading-none font-bold tracking-tight sm:text-6xl">
        Afdelingen
      </h1>
      <p className="text-ink-soft mt-6 max-w-2xl text-lg leading-relaxed sm:text-xl">
        Op zondag speel je met je leeftijdsgenoten, in je afdeling. Je hoort bij
        de afdeling van je geboortejaar, ook als je een jaar overdoet. Zo staat
        het in Chirojaar {formatChirojaar(year)}.
      </p>

      {!groups.ok ? (
        <LoadError
          className="mt-12"
          message="De afdelingen konden niet geladen worden."
        />
      ) : shown.length === 0 ? (
        <p className="text-ink-soft mt-12 text-lg">
          De afdelingen voor dit jaar staan er binnenkort.
        </p>
      ) : (
        <ul className="divide-ink/10 border-ink/10 mt-12 grid divide-y border-y sm:grid-cols-2 sm:gap-x-12 sm:divide-y-0 sm:border-0">
          {shown.map((group) => (
            <li key={group.id} className="py-5 sm:py-6">
              <AfdelingCard group={group} />
            </li>
          ))}
        </ul>
      )}

      {shown.some((g) => !g.photoUrl && isOfficialBadge(g.badgeUrl)) && (
        <p className="text-ink-soft mt-16 text-xs">
          <ExternalLink href={BADGE_CREDIT.url}>
            {BADGE_CREDIT.text}
          </ExternalLink>
        </p>
      )}
    </Container>
  );
}
