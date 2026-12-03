import { type Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ButtonLink } from "~/components/site/button-link";
import { Container } from "~/components/site/container";
import { ExternalLink } from "~/components/site/external-link";
import {
  afdelingFacts,
  afdelingPicture,
  mascotOf,
} from "~/features/age-groups/afdeling-card";
import {
  BADGE_CREDIT,
  findGroup,
  isOfficialBadge,
  groupSlug,
} from "~/features/age-groups/chiro";
import { formatEventWhen, formatPlaceName } from "~/features/calendar/format";
import { forGroup } from "~/features/calendar/occurrences";
import { getAgenda, getAgeGroups } from "~/features/calendar/queries";
import { LeidingProfile } from "~/features/people/leiding-profile";
import { LeidingSurprise } from "~/features/people/leiding-surprise";
import { getSiteSettings } from "~/features/settings/queries";
import { getLeidingOf } from "~/features/people/queries";

/**
 * Re-render hourly, for what depends on the date (the next Sunday, the
 * camp countdown). Edits show at once anyway, and the data comes from the
 * content cache, so this costs no database queries.
 */
export const revalidate = 3600;

type Props = { params: Promise<{ slug: string }> };

async function load(params: Props["params"]) {
  const { slug } = await params;
  const groups = await getAgeGroups();
  const group = findGroup(groups, slug);
  if (!group) notFound();
  if (slug !== groupSlug(group))
    permanentRedirect(`/afdelingen/${groupSlug(group)}`);
  return { group, groups };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { group } = await load(params);
  const facts = afdelingFacts(group);
  return {
    title: group.name,
    description: `De ${group.name} van Chiro Sint-Jan Houthulst${facts.grades ? `: ${facts.grades}` : ""}.`,
  };
}

export default async function AfdelingPage({ params }: Props) {
  const { group, groups } = await load(params);
  const facts = afdelingFacts(group);
  const picture = afdelingPicture(group);
  const mascot = mascotOf(group);
  const [leiding, { showLeidingsboom: showLeiding }] = await Promise.all([
    getLeidingOf(group, groups),
    getSiteSettings(),
  ]);
  const upcoming = (await getAgenda({ months: 3, group }))
    .map((o) => forGroup(o, group, groups))
    .filter((o) => !o.cancelled)
    .slice(0, 6);

  const extras = [
    facts.official && { label: "Chiro-afdeling", value: facts.official },
    mascot && { label: "Mascotte", value: mascot },
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <Container className="pt-8 pb-24 sm:pt-12">
      <Link
        href="/afdelingen"
        className="text-ink-soft hover:text-ink -my-2 inline-block py-2 text-sm font-medium"
      >
        Alle afdelingen
      </Link>

      {/* Who they are */}
      <header className="mt-6 flex items-start justify-between gap-8">
        <div className="max-w-2xl">
          <h1 className="font-display text-5xl leading-none font-bold tracking-tight sm:text-6xl">
            {group.name}
          </h1>
          <p className="text-ink-soft mt-4 text-lg sm:text-xl">
            {[facts.grades, facts.born, facts.gender?.toLowerCase()]
              .filter(Boolean)
              .join(", ")}
          </p>
          {group.description && (
            <div className="text-ink-soft mt-6 space-y-4 text-lg leading-relaxed">
              {group.description.split(/\n{2,}/).map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          )}
        </div>
        {picture?.badge && (
          <Image
            src={picture.src}
            alt={`Afdelingskenteken van de ${group.name}`}
            width={160}
            height={160}
            className="size-24 shrink-0 object-contain sm:size-32"
          />
        )}
      </header>

      {/* The leiding: the heart of the page */}
      <section aria-labelledby="leiding" className="mt-14">
        <h2
          id="leiding"
          className="font-display text-3xl leading-tight font-bold tracking-tight sm:text-4xl"
        >
          De leiding
        </h2>
        {!showLeiding ? (
          <div className="mt-6">
            <LeidingSurprise count={leiding.length} />
          </div>
        ) : leiding.length === 0 && !group.leidingPhotoUrl ? (
          <p className="text-ink-soft mt-4 text-lg">
            De leiding van dit jaar staat er binnenkort.
          </p>
        ) : (
          <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-14">
            {(group.leidingPhotoUrl || (picture && !picture.badge)) && (
              <Image
                src={group.leidingPhotoUrl ?? picture!.src}
                alt={`De leiding van de ${group.name}`}
                width={972}
                height={1172}
                priority
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="shadow-photo aspect-[4/5] w-full rounded-[2rem] object-cover lg:sticky lg:top-24"
              />
            )}
            <ul className="grid content-start gap-x-8 gap-y-10 sm:grid-cols-2">
              {leiding.map((person) => (
                <li key={person.id}>
                  <LeidingProfile person={person} />
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* What's planned */}
      <section aria-labelledby="gepland" className="mt-20 max-w-3xl">
        <h2
          id="gepland"
          className="font-display text-2xl leading-tight font-bold"
        >
          Wat staat er gepland
        </h2>
        {upcoming.length === 0 ? (
          <p className="text-ink-soft mt-4">
            Nog niets gepland de komende maanden.
          </p>
        ) : (
          <ul className="divide-ink/10 border-ink/10 mt-4 divide-y border-y">
            {upcoming.map((o) => (
              <li key={o.key}>
                <Link href={o.href} className="group block py-3">
                  <span className="font-medium group-hover:underline">
                    {o.title}
                  </span>
                  <span className="text-ink-soft block text-sm">
                    {formatEventWhen(o)}, {formatPlaceName(o)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-6">
          <ButtonLink
            href={`/kalender?afdeling=${groupSlug(group)}`}
            variant="secondary"
          >
            Kalender van de {group.name}
          </ButtonLink>
        </div>
      </section>

      {/* The small print: official afdeling, mascot, more info */}
      {(extras.length > 0 || group.infoUrl || group.mascotImageUrl) && (
        <aside className="border-ink/10 text-ink-soft mt-20 flex flex-wrap items-center gap-x-10 gap-y-4 border-t pt-8 text-sm">
          {group.mascotImageUrl && (
            <Image
              src={group.mascotImageUrl}
              alt={mascot ? `${mascot}, de mascotte` : "De mascotte"}
              width={96}
              height={96}
              className="size-16 object-contain"
            />
          )}
          {extras.map((extra) => (
            <p key={extra.label}>
              {extra.label}:{" "}
              <span className="text-ink font-medium">{extra.value}</span>
            </p>
          ))}
          {group.infoUrl && (
            <ExternalLink href={group.infoUrl}>
              Meer over deze afdeling
            </ExternalLink>
          )}
          {picture?.badge && isOfficialBadge(picture.src) && (
            <ExternalLink href={BADGE_CREDIT.url} className="text-xs">
              {BADGE_CREDIT.text}
            </ExternalLink>
          )}
        </aside>
      )}
    </Container>
  );
}
