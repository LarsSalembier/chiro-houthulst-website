import { type Metadata } from "next";
import { breadcrumbData } from "~/lib/structured-data";
import { JsonLd } from "~/components/site/json-ld";
import { pageMetadata } from "~/lib/metadata";
import { Photo } from "~/components/site/photo";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ButtonLink } from "~/components/site/button-link";
import { Container } from "~/components/site/container";
import { BookingInfo } from "~/features/tents/booking-info";
import {
  formatTentDescription,
  formatTentPrice,
  rentalFacts,
} from "~/features/tents/format";
import { TentPlaceholder } from "~/features/tents/tent-placeholder";
import {
  getActiveTentBySlug,
  getActiveTerms,
  tentSlug,
} from "~/features/tents/queries";
import { settle } from "~/lib/settle";

/**
 * Re-render hourly, for what depends on the date (the next Sunday, the
 * camp countdown). Edits show at once anyway, and the data comes from the
 * content cache, so this costs no database queries.
 */
export const revalidate = 3600;

type Props = { params: Promise<{ slug: string }> };

async function loadTent(params: Props["params"]) {
  const { slug } = await params;
  const tent = await getActiveTentBySlug(slug);
  if (!tent) notFound();
  if (slug !== tentSlug(tent))
    permanentRedirect(`/tentverhuur/${tentSlug(tent)}`);
  return tent;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tent = await loadTent(params);
  return pageMetadata({
    title: tent.name,
    description: `Huur de ${tent.name} van Chiro Sint-Jan Houthulst voor ${formatTentPrice(tent.price)}.`,
    path: `/tentverhuur/${tentSlug(tent)}`,
  });
}

export default async function TentPage({ params }: Props) {
  const tent = await loadTent(params);
  const [terms] = await Promise.all([
    settle(getActiveTerms(), "tent rental terms"),
  ]);

  return (
    <>
      <Container className="pt-8 pb-12 sm:pt-12">
        <JsonLd
          data={breadcrumbData([
            { name: "Verhuur", path: "/tentverhuur" },
            { name: tent.name, path: `/tentverhuur/${tentSlug(tent)}` },
          ])}
        />
        <Link
          href="/tentverhuur"
          className="text-ink-soft hover:text-ink -my-2 inline-block py-2 text-sm font-medium"
        >
          Terug naar alle tenten
        </Link>

        <div className="mt-6 grid gap-12 lg:grid-cols-[1fr_22rem] lg:gap-16">
          <div>
            <h1 className="font-display text-4xl leading-tight font-bold tracking-tight sm:text-5xl">
              {tent.name}
            </h1>
            {tent.imageUrl ? (
              <Photo
                src={tent.imageUrl}
                alt={tent.name}
                width={1440}
                height={1080}
                priority
                sizes="(min-width: 1024px) 60vw, 100vw"
                className="shadow-photo mt-8 aspect-[4/3] w-full rounded-[2rem] object-cover"
              />
            ) : (
              <TentPlaceholder className="mt-8 aspect-[4/3] w-full rounded-[2rem]" />
            )}
            <p className="text-ink-soft mt-8 max-w-2xl text-lg leading-relaxed">
              {formatTentDescription(tent.description)}
            </p>
          </div>

          <aside className="lg:pt-2">
            <dl className="divide-ink/10 border-ink/10 divide-y border-y">
              {rentalFacts(tent).map((fact) => (
                <div key={fact.label} className="py-4">
                  <dt className="text-ink-soft text-sm">{fact.label}</dt>
                  <dd className="mt-1 font-medium tabular-nums">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-8">
              <ButtonLink href="#reserveren" className="w-full">
                Reserveren
              </ButtonLink>
            </div>
          </aside>
        </div>
      </Container>

      <BookingInfo terms={terms} />
    </>
  );
}
