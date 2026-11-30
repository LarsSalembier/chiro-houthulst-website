import { type Metadata } from "next";
import Image from "next/image";
import { Phone, Tent } from "lucide-react";
import { ButtonLink } from "~/components/site/button-link";
import { Container } from "~/components/site/container";
import { LoadError } from "~/components/site/load-error";
import { photos, site } from "~/content/site";
import { settle } from "~/lib/settle";
import {
  getAllMainLeaders,
  getAllTentRentals,
  getAllTentRentalTerms,
} from "./actions";

export const metadata: Metadata = {
  title: "Tenten huren",
  description:
    "Huur een tent van Chiro Sint-Jan Houthulst voor je feest, kamp of evenement.",
};

const priceFormat = new Intl.NumberFormat("nl-BE", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

function telHref(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

/** Re-render at most every minute, so a failed load recovers on its own. */
export const revalidate = 60;

export default async function Tentverhuur() {
  const [mainLeaders, tents, terms] = await Promise.all([
    settle(getAllMainLeaders(), "main leaders"),
    settle(getAllTentRentals(), "tents"),
    settle(getAllTentRentalTerms(), "tent rental terms"),
  ]);

  return (
    <>
      <section>
        <Container className="grid items-center gap-12 pt-10 pb-16 sm:pt-16 lg:grid-cols-2 lg:gap-20 lg:pb-24">
          <div>
            <h1 className="font-display text-5xl leading-[1] font-extrabold tracking-tight sm:text-6xl">
              Tenten huren
            </h1>
            <p className="text-ink-soft mt-6 max-w-md text-lg leading-relaxed">
              Een feest, kamp of evenement? We verhuren onze tenten ook aan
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
            className="font-display mb-10 text-4xl font-bold tracking-tight"
          >
            Aanbod
          </h2>
          {!tents.ok ? (
            <LoadError message="De tenten konden niet geladen worden." />
          ) : tents.data.length > 0 ? (
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {tents.data.map((tent) => (
                <li
                  key={tent.id}
                  className="border-ink/10 flex flex-col overflow-hidden rounded-3xl border bg-white/70"
                >
                  {tent.imageUrl ? (
                    <div className="relative aspect-[4/3]">
                      <Image
                        src={tent.imageUrl}
                        alt={tent.name}
                        fill
                        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="bg-sand/40 text-ink-soft grid aspect-[4/3] place-items-center">
                      <Tent className="size-12" aria-hidden="true" />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col px-6 py-5">
                    <h3 className="font-display text-xl leading-tight font-semibold">
                      {tent.name}
                    </h3>
                    {tent.description && (
                      <p className="text-ink-soft mt-2 leading-relaxed">
                        {tent.description}
                      </p>
                    )}
                    <p className="text-bordeaux mt-auto pt-4 text-lg font-bold">
                      {priceFormat.format(tent.price)}
                    </p>
                  </div>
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

      <section id="reserveren" className="py-20">
        <Container className="grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="font-display text-4xl font-bold tracking-tight">
              Reserveren
            </h2>
            <p className="text-ink-soft mt-4 text-lg">
              Bel of stuur een bericht naar de hoofdleiding, of mail naar{" "}
              <a
                href={`mailto:${site.email}`}
                className="text-bordeaux font-medium hover:underline"
              >
                {site.email}
              </a>
              .
            </p>
            {!mainLeaders.ok ? (
              <LoadError
                className="mt-6"
                message="De telefoonnummers konden niet geladen worden."
              />
            ) : (
              mainLeaders.data.length > 0 && (
                <ul className="divide-ink/10 border-ink/10 mt-6 divide-y rounded-3xl border bg-white/70 px-6">
                  {mainLeaders.data.map((leader) => (
                    <li
                      key={leader.id}
                      className="flex items-center justify-between gap-4 py-4"
                    >
                      <span>{leader.name}</span>
                      <a
                        href={telHref(leader.phone)}
                        className="text-bordeaux inline-flex min-h-11 items-center gap-2 font-medium whitespace-nowrap hover:underline"
                      >
                        <Phone className="size-4" aria-hidden="true" />
                        {leader.phone}
                      </a>
                    </li>
                  ))}
                </ul>
              )
            )}
          </div>

          {!terms.ok ? (
            <LoadError message="De voorwaarden konden niet geladen worden." />
          ) : (
            terms.data.length > 0 && (
              <div>
                <h2 className="font-display text-4xl font-bold tracking-tight">
                  Voorwaarden
                </h2>
                <ol className="text-ink-soft marker:text-bordeaux mt-6 list-decimal space-y-3 pl-5 text-lg leading-relaxed marker:font-semibold">
                  {terms.data.map((term) => (
                    <li key={term.id}>{term.text}</li>
                  ))}
                </ol>
              </div>
            )
          )}
        </Container>
      </section>
    </>
  );
}
