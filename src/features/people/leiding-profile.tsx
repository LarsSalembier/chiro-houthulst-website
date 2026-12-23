import { Photo } from "~/components/site/photo";
import { Phone } from "lucide-react";
import { telHref } from "~/components/site/contact-list";
import { cn } from "~/lib/cn";
import type { Person } from "~/server/db/schema";
import { profileFacts } from "./profile";

/** One leiding with their kaartje: photo, name, phone number and the facts they filled in. */
export function LeidingProfile({
  person,
  wide = false,
}: {
  person: Person;
  /** One profile per row on large screens: the facts in two columns. */
  wide?: boolean;
}) {
  const facts = profileFacts(person);
  return (
    <article className="grid grid-cols-[6.5rem_1fr] gap-5 sm:grid-cols-[8rem_1fr]">
      {person.photoUrl ? (
        <Photo
          src={person.photoUrl}
          alt=""
          width={256}
          height={320}
          sizes="8rem"
          className="aspect-[4/5] w-full rounded-2xl object-cover"
        />
      ) : (
        <span
          aria-hidden="true"
          className="bg-ink/[0.06] font-display grid aspect-[4/5] w-full place-items-center rounded-2xl text-4xl font-bold"
        >
          {person.name.charAt(0).toUpperCase()}
        </span>
      )}
      <div className="min-w-0">
        <h3 className="font-display text-xl leading-tight font-bold">
          {person.name}
        </h3>
        {person.phone && (
          <a
            href={telHref(person.phone)}
            className="text-bordeaux -my-1 inline-flex min-h-11 items-center gap-2 font-medium whitespace-nowrap hover:underline"
          >
            <Phone className="size-4" aria-hidden="true" />
            {person.phone}
          </a>
        )}
        {facts.length > 0 && (
          <dl
            className={cn(
              "mt-3 grid gap-y-2 text-sm leading-snug",
              wide && "lg:grid-cols-2 lg:gap-x-8",
            )}
          >
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt className="text-ink-soft">{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </article>
  );
}
