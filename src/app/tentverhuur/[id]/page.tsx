import { type Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink } from "~/components/site/button-link";
import { Container } from "~/components/site/container";
import { getAllMainLeaders } from "~/app/contacts/actions";
import { BookingInfo } from "~/features/tents/booking-info";
import {
  formatTentDescription,
  formatTentPrice,
  tentPhoto,
} from "~/features/tents/format";
import { getActiveTentById, getActiveTerms } from "~/features/tents/queries";
import { settle } from "~/lib/settle";

/** Re-render at most every minute, so edits show up quickly. */
export const revalidate = 60;

type Props = { params: Promise<{ id: string }> };

async function loadTent(params: Props["params"]) {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) notFound();
  const tent = await getActiveTentById(numericId);
  if (!tent) notFound();
  return tent;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tent = await loadTent(params);
  return {
    title: tent.name,
    description: `Huur de ${tent.name} van Chiro Sint-Jan Houthulst voor ${formatTentPrice(tent.price)}.`,
  };
}

export default async function TentPage({ params }: Props) {
  const tent = await loadTent(params);
  const [leaders, terms] = await Promise.all([
    settle(getAllMainLeaders(), "main leaders"),
    settle(getActiveTerms(), "tent rental terms"),
  ]);

  return (
    <>
      <Container className="pt-8 pb-12 sm:pt-12">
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
            <Image
              src={tentPhoto(tent.imageUrl)}
              alt={tent.name}
              width={1440}
              height={1080}
              priority
              sizes="(min-width: 1024px) 60vw, 100vw"
              className="shadow-photo mt-8 aspect-[4/3] w-full rounded-[2rem] object-cover"
            />
            <p className="text-ink-soft mt-8 max-w-2xl text-lg leading-relaxed">
              {formatTentDescription(tent.description)}
            </p>
          </div>

          <aside className="lg:pt-2">
            <dl className="divide-ink/10 border-ink/10 divide-y border-y">
              <div className="py-4">
                <dt className="text-ink-soft text-sm">Prijs</dt>
                <dd className="mt-1 font-medium tabular-nums">
                  {formatTentPrice(tent.price)}
                </dd>
              </div>
              <div className="py-4">
                <dt className="text-ink-soft text-sm">Reserveren</dt>
                <dd className="mt-1 font-medium">Via de hoofdleiding</dd>
              </div>
            </dl>
            <div className="mt-8">
              <ButtonLink href="#reserveren" className="w-full">
                Deze tent reserveren
              </ButtonLink>
            </div>
          </aside>
        </div>
      </Container>

      <BookingInfo leaders={leaders} terms={terms} />
    </>
  );
}
