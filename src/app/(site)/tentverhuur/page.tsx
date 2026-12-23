import { type Metadata } from "next";
import { pageMetadata } from "~/lib/metadata";
import { Photo } from "~/components/site/photo";
import Link from "next/link";
import { ButtonLink } from "~/components/site/button-link";
import { Container } from "~/components/site/container";
import { LoadError } from "~/components/site/load-error";
import { photoOf } from "~/content/site";
import { getSiteSettings } from "~/features/settings/queries";
import { BookingInfo } from "~/features/tents/booking-info";
import {
  formatTentDescription,
  formatTentPrice,
  rentalTitle,
} from "~/features/tents/format";
import { TentPlaceholder } from "~/features/tents/tent-placeholder";
import {
  getActiveTents,
  getActiveTerms,
  tentSlug,
} from "~/features/tents/queries";
import { settle } from "~/lib/settle";

export const metadata: Metadata = pageMetadata({
  title: "Verhuur",
  description:
    "Huur een tent van Chiro Sint-Jan Houthulst voor je feest, kamp of evenement.",
  path: "/tentverhuur",
});

/**
 * Re-render hourly, for what depends on the date (the next Sunday, the
 * camp countdown). Edits show at once anyway, and the data comes from the
 * content cache, so this costs no database queries.
 */
export const revalidate = 3600;

export default async function Tentverhuur() {
  const [tents, terms, settings] = await Promise.all([
    settle(getActiveTents(), "tents"),
    settle(getActiveTerms(), "tent rental terms"),
    getSiteSettings(),
  ]);
  // The rental photo from the homepage (Websitebeheer), if there is one.
  const photo = photoOf(settings.tentsPhoto, settings.tentsPhotoAlt);
  const title = rentalTitle(tents.ok ? tents.data.map((t) => t.category) : []);

  return (
    <>
      <section>
        <Container className="grid items-center gap-12 pt-10 pb-16 sm:pt-16 lg:grid-cols-2 lg:gap-20 lg:pb-24">
          <div>
            <h1 className="font-display text-5xl leading-none font-bold tracking-tight sm:text-6xl">
              {title}
            </h1>
            <p className="text-ink-soft mt-6 max-w-md text-lg leading-relaxed">
              Een feest, een kamp of een evenement? Onze tenten staan klaar.
            </p>
          </div>
          {photo ? (
            <Photo
              src={photo.src}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="shadow-photo aspect-[4/3] w-full rounded-[2rem] object-cover"
            />
          ) : (
            <TentPlaceholder className="aspect-[4/3] w-full rounded-[2rem]" />
          )}
        </Container>
      </section>

      <section aria-labelledby="aanbod" className="bg-paper-deep py-20">
        <Container>
          <h2
            id="aanbod"
            className="font-display mb-10 text-4xl leading-tight font-bold tracking-tight"
          >
            Aanbod
          </h2>
          {!tents.ok ? (
            <LoadError message="De tenten konden niet geladen worden." />
          ) : tents.data.length > 0 ? (
            <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {tents.data.map((tent) => (
                <li key={tent.id}>
                  <Link
                    href={`/tentverhuur/${tentSlug(tent)}`}
                    className="group flex h-full flex-col rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
                      {tent.imageUrl ? (
                        <Photo
                          src={tent.imageUrl}
                          alt=""
                          fill
                          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                          className="transform-gpu object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                        />
                      ) : (
                        <TentPlaceholder className="absolute inset-0" />
                      )}
                    </div>
                    <div className="mt-5 flex items-baseline justify-between gap-4">
                      <h3 className="font-display decoration-bordeaux/40 text-xl leading-tight font-semibold underline-offset-4 group-hover:underline">
                        {tent.name}
                      </h3>
                      <span className="text-bordeaux font-semibold tabular-nums">
                        {formatTentPrice(tent.price)}
                        {tent.priceUnit && (
                          <span className="text-ink-soft font-normal">
                            {" "}
                            {tent.priceUnit}
                          </span>
                        )}
                      </span>
                    </div>
                    <p className="text-ink-soft mt-2 line-clamp-2 leading-relaxed">
                      {formatTentDescription(tent.description)}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex flex-col items-start gap-6">
              <p className="text-ink-soft max-w-xl text-lg">
                Het aanbod staat nog niet online. De hoofdleiding vertelt je
                graag welke tenten er zijn en wat ze kosten.
              </p>
              <ButtonLink href="#reserveren">
                Hoofdleiding contacteren
              </ButtonLink>
            </div>
          )}
        </Container>
      </section>

      <BookingInfo terms={terms} />
    </>
  );
}
