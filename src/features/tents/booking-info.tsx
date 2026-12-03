import { ContactPeople } from "~/features/people/contact-people";
import { Container } from "~/components/site/container";
import { LoadError } from "~/components/site/load-error";
import { type Settled } from "~/lib/settle";
import { getSiteSettings } from "~/features/settings/queries";

type Term = { id: number; text: string };

/** Reservation contacts and rental terms, shared by the tent pages. */
export async function BookingInfo({ terms }: { terms: Settled<Term[]> }) {
  const { email, rentalsRoles } = await getSiteSettings();
  return (
    <section id="reserveren" className="py-20">
      <Container className="grid gap-16 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 className="font-display text-4xl leading-tight font-bold tracking-tight">
            Reserveren
          </h2>
          <p className="text-ink-soft mt-4 text-lg">
            Bel of stuur een bericht, of mail naar{" "}
            <a
              href={`mailto:${email}`}
              className="text-bordeaux font-medium hover:underline"
            >
              {email}
            </a>
            .
          </p>
          <div className="mt-8">
            <ContactPeople roles={rentalsRoles} />
          </div>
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
