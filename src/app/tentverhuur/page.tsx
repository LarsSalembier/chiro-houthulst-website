import { type Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "~/components/site/button-link";
import { Container } from "~/components/site/container";
import { LoadError } from "~/components/site/load-error";
import { photos } from "~/content/site";
import { getAllMainLeaders } from "~/app/contacts/actions";
import { BookingInfo } from "~/features/tents/booking-info";
import {
  formatTentDescription,
  formatTentPrice,
  tentPhoto,
} from "~/features/tents/format";
import { getActiveTents, getActiveTerms } from "~/features/tents/queries";
import { settle } from "~/lib/settle";

export const metadata: Metadata = {
  title: "Tenten huren",
  description:
    "Huur een tent van Chiro Sint-Jan Houthulst voor je feest, kamp of evenement.",
};

/** Re-render at most every minute, so a failed load recovers on its own. */
export const revalidate = 60;

export default async function Tentverhuur() {
  const [leaders, tents, terms] = await Promise.all([
    settle(getAllMainLeaders(), "main leaders"),
    settle(getActiveTents(), "tents"),
    settle(getActiveTerms(), "tent rental terms"),
  ]);

  return (
    <>
      <section>
        <Container className="grid items-center gap-12 pt-10 pb-16 sm:pt-16 lg:grid-cols-2 lg:gap-20 lg:pb-24">
          <div>
            <h1 className="font-display text-5xl leading-none font-bold tracking-tight sm:text-6xl">
              Tenten huren
            </h1>
            <p className="text-ink-soft mt-6 max-w-md text-lg leading-relaxed">
              Voor een feest, kamp of evenement verhuren we onze tenten ook aan
              verenigingen en particulieren.
            </p>
          </div>
          <Image
            src={photos.tent.src}
            alt={photos.tent.alt}
            width={photos.tent.width}
            height={photos.tent.height}
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="shadow-photo aspect-[4/3] w-full rounded-[2rem] object-cover"
          />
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
                    href={`/tentverhuur/${tent.id}`}
                    className="group flex h-full flex-col rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
                      <Image
                        src={tentPhoto(tent.imageUrl)}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                        className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="mt-5 flex items-baseline justify-between gap-4">
                      <h3 className="font-display decoration-bordeaux/40 text-xl leading-tight font-semibold underline-offset-4 group-hover:underline">
                        {tent.name}
                      </h3>
                      <span className="text-bordeaux font-semibold tabular-nums">
                        {formatTentPrice(tent.price)}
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

      <BookingInfo leaders={leaders} terms={terms} />
    </>
  );
}
