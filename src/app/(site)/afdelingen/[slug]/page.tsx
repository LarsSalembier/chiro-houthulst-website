import { type Metadata } from "next";
import { breadcrumbData } from "~/lib/structured-data";
import { JsonLd } from "~/components/site/json-ld";
import { pageMetadata } from "~/lib/metadata";
import { Photo } from "~/components/site/photo";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { Container } from "~/components/site/container";
import { cn } from "~/lib/cn";
import { ExternalLink } from "~/components/site/external-link";
import {
  afdelingFacts,
  afdelingPicture,
} from "~/features/age-groups/afdeling-card";
import {
  BADGE_CREDIT,
  findGroup,
  isOfficialBadge,
  groupSlug,
} from "~/features/age-groups/chiro";
import { getAgeGroups } from "~/features/calendar/queries";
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
  return pageMetadata({
    title: group.name,
    description: `De ${group.name} van Chiro Sint-Jan Houthulst${facts.grades ? ` (${facts.grades})` : ""} en hun leiding.`,
    path: `/afdelingen/${groupSlug(group)}`,
  });
}

export default async function AfdelingPage({ params }: Props) {
  const { group, groups } = await load(params);
  const facts = afdelingFacts(group);
  const picture = afdelingPicture(group);
  // The leiding's group photo, or the afdeling's own photo (not a badge).
  const teamPhoto = Boolean(
    group.leidingPhotoUrl || (picture && !picture.badge),
  );
  const [leiding, { showLeidingsboom: showLeiding }] = await Promise.all([
    getLeidingOf(group, groups),
    getSiteSettings(),
  ]);
  const extras = [
    facts.official && { label: "Chiro-afdeling", value: facts.official },
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <Container className="pt-8 pb-24 sm:pt-12">
      <JsonLd
        data={breadcrumbData([
          { name: "Afdelingen", path: "/afdelingen" },
          { name: group.name, path: `/afdelingen/${groupSlug(group)}` },
        ])}
      />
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
          <Photo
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
          <div
            className={cn(
              "mt-8 grid gap-10 lg:gap-14",
              teamPhoto && "lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]",
            )}
          >
            {/* Large screens: as tall as the list beside it (up to a screen high), staying in view. */}
            {teamPhoto && (
              <div>
                <Photo
                  src={group.leidingPhotoUrl ?? picture!.src}
                  alt={`De leiding van de ${group.name}`}
                  width={1200}
                  height={1200}
                  priority
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  className="shadow-photo aspect-square w-full rounded-[2rem] object-cover lg:sticky lg:top-24 lg:aspect-auto lg:h-[calc(100svh-8rem)] lg:max-h-full"
                />
              </div>
            )}
            {/* Next to the group photo there's room for one profile per row. */}
            <ul
              className={cn(
                "grid content-start gap-x-8 gap-y-10 sm:grid-cols-2",
                teamPhoto && "lg:grid-cols-1",
              )}
            >
              {leiding.map((person) => (
                <li key={person.id}>
                  <LeidingProfile person={person} wide={teamPhoto} />
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* The small print: official afdeling, more info */}
      {(extras.length > 0 || group.infoUrl) && (
        <aside className="border-ink/10 text-ink-soft mt-20 flex flex-wrap items-center gap-x-10 gap-y-4 border-t pt-8 text-sm">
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
