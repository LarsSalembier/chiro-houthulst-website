import "server-only";
import { rethrowIfUnavailable } from "~/server/db/errors";

import { eq } from "drizzle-orm";
import { cache } from "react";
import { cachedContent } from "~/server/cache";
import { db } from "~/server/db/db";
import { people, personAgeGroups, type Person } from "~/server/db/schema";
import { compareLeiding, type PersonRole } from "./types";

export type PersonWithAfdelingen = Person & { afdelingIds: number[] };

/** Everyone, with the afdelingen they lead (beheer). */
export const getPeople = cache(
  cachedContent("people", async (): Promise<PersonWithAfdelingen[]> => {
    const [rows, links] = await Promise.all([
      db.select().from(people),
      db.select().from(personAgeGroups),
    ]);
    return rows
      .map((p) => ({
        ...p,
        afdelingIds: links
          .filter((l) => l.personId === p.id)
          .map((l) => l.ageGroupId),
      }))
      .sort(compareLeiding);
  }),
);

/** Active people with one of these functions, for the website. */
export async function getPeopleByRole(roles: PersonRole[]) {
  if (roles.length === 0) return [];
  try {
    return (await getPeople()).filter(
      (p) => p.active && p.role !== null && roles.includes(p.role),
    );
  } catch (error) {
    rethrowIfUnavailable(error, "people");
    return [];
  }
}

/**
 * The active leiding of one afdeling. A split afdeling's leiding is that of
 * its parts together: the Rakwi leiding is the Rakkers' and the Kwiks'.
 */
export async function getLeidingOf(
  group: { id: number },
  groups: { id: number; parentId: number | null }[] = [],
) {
  const ids = [
    group.id,
    ...groups.filter((g) => g.parentId === group.id).map((g) => g.id),
  ];
  return (await getPeople()).filter(
    (p) => p.active && p.afdelingIds.some((id) => ids.includes(id)),
  );
}

export async function getPerson(id: number) {
  const [row] = await db
    .select()
    .from(people)
    .where(eq(people.id, id))
    .limit(1);
  return row ?? null;
}
