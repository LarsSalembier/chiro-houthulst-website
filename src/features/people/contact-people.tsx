import { ContactList } from "~/components/site/contact-list";
import { getPeopleByRole } from "./queries";
import { roleTitle, type PersonRole } from "./types";

/**
 * The people to contact, per function, with titles that fit the count:
 * "Volwassen begeleider" for one, "Volwassen begeleiding" for more.
 */
export async function ContactPeople({
  roles,
  headingLevel = 3,
}: {
  roles: PersonRole[];
  headingLevel?: 2 | 3;
}) {
  const people = await getPeopleByRole(roles);
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <div className="space-y-10">
      {roles.map((role) => {
        const list = people.filter((p) => p.role === role);
        if (list.length === 0) return null;
        return (
          <div key={role}>
            <Heading className="font-display mb-4 text-xl leading-tight font-semibold">
              {roleTitle(role, list.length)}
            </Heading>
            <ContactList people={list} />
          </div>
        );
      })}
    </div>
  );
}
