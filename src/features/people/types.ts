/** A person's function in the Chiro this year. */
export type PersonRole = "hoofdleiding" | "vb" | "leiding";

/** pending: waiting for the hoofdleiding. linked: tied to a person. ignored: not Chiro. */
export type AccountStatus = "pending" | "linked" | "ignored";

export const ROLE_LABELS: Record<PersonRole, { one: string; many: string }> = {
  hoofdleiding: { one: "Hoofdleiding", many: "Hoofdleiding" },
  vb: { one: "Volwassen begeleider", many: "Volwassen begeleiding" },
  leiding: { one: "Leiding", many: "Leiding" },
};

/** "Volwassen begeleider" for one, "Volwassen begeleiding" for several. */
export const roleTitle = (role: PersonRole, count: number) =>
  count === 1 ? ROLE_LABELS[role].one : ROLE_LABELS[role].many;

/**
 * How leiding is listed everywhere: oldest first, then by name. Unknown
 * ages go last.
 */
export function compareLeiding(
  a: { birthYear: number | null; name: string },
  b: { birthYear: number | null; name: string },
) {
  if (a.birthYear !== b.birthYear) {
    if (a.birthYear === null) return 1;
    if (b.birthYear === null) return -1;
    return a.birthYear - b.birthYear;
  }
  return a.name.localeCompare(b.name, "nl");
}
