import { Mail, Phone } from "lucide-react";

export type ContactPerson = {
  id: number;
  name: string;
  phone: string | null;
  email: string | null;
  note: string | null;
};

export function telHref(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

/** Hoofdleiding or VB: name and note on the left, call and mail on the right. */
export function ContactList({ people }: { people: ContactPerson[] }) {
  return (
    <ul className="divide-ink/10 border-ink/10 divide-y border-y">
      {people.map((person) => (
        <li
          key={person.id}
          // Same height with or without a phone number or mail button.
          className="grid min-h-15 grid-cols-[1fr_auto] items-center gap-x-4 py-2"
        >
          <span className="min-w-0">
            <span className="block text-lg">{person.name}</span>
            {person.note && (
              <span className="text-ink-soft block text-sm">{person.note}</span>
            )}
          </span>
          <span className="flex items-center gap-1">
            {person.phone && (
              <a
                href={telHref(person.phone)}
                className="text-bordeaux inline-flex min-h-11 items-center gap-2 font-medium whitespace-nowrap hover:underline"
              >
                <Phone className="size-4" aria-hidden="true" />
                {person.phone}
              </a>
            )}
            {person.email && (
              <a
                href={`mailto:${person.email}`}
                aria-label={`Mail ${person.name}`}
                title={person.email}
                className="text-bordeaux hover:bg-bordeaux/10 grid size-11 place-items-center rounded-full"
              >
                <Mail className="size-4" aria-hidden="true" />
              </a>
            )}
          </span>
        </li>
      ))}
    </ul>
  );
}
