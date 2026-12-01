import { Phone } from "lucide-react";
import { Container } from "~/components/site/container";
import { LoadError } from "~/components/site/load-error";
import { site } from "~/content/site";
import { type Settled } from "~/lib/settle";

type Leader = { id: number; name: string; phone: string };
type Term = { id: number; text: string };

function telHref(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

/** Reservation contacts and rental terms, shared by the tent pages. */
export function BookingInfo({
  leaders,
  terms,
}: {
  leaders: Settled<Leader[]>;
  terms: Settled<Term[]>;
}) {
  return (
    <section id="reserveren" className="py-20">
      <Container className="grid gap-16 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 className="font-display text-4xl leading-tight font-bold tracking-tight">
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
          {!leaders.ok ? (
            <LoadError
              className="mt-6"
              message="De telefoonnummers konden niet geladen worden."
            />
          ) : (
            leaders.data.length > 0 && (
              <ul className="divide-ink/10 border-ink/10 mt-6 divide-y border-y">
                {leaders.data.map((leader) => (
                  <li
                    key={leader.id}
                    className="flex items-center justify-between gap-4 py-2"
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

        <div>
          <h2 className="font-display text-4xl leading-tight font-bold tracking-tight">
            Voorwaarden
          </h2>
          {!terms.ok ? (
            <LoadError
              className="mt-6"
              message="De voorwaarden konden niet geladen worden."
            />
          ) : terms.data.length > 0 ? (
            <ol className="text-ink-soft marker:text-bordeaux mt-6 list-decimal space-y-3 pl-5 text-lg leading-relaxed marker:font-semibold">
              {terms.data.map((term) => (
                <li key={term.id}>{term.text}</li>
              ))}
            </ol>
          ) : (
            <p className="text-ink-soft mt-4 text-lg">
              De hoofdleiding legt de voorwaarden uit bij je reservatie.
            </p>
          )}
        </div>
      </Container>
    </section>
  );
}
