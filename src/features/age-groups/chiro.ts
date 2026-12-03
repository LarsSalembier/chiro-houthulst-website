import { slugify } from "~/lib/slug";

/**
 * How Chirojeugd Vlaanderen organises afdelingen, and how ours map onto them.
 *
 * Afdelingen follow school years; a group decides each Chirojaar which
 * afdelingen it runs and whether it splits some (Tito's → Tippers + Toppers).
 * Members are placed by birth year, so a child who repeats a school year
 * stays with their age group.
 */

export type Afdeling =
  "ribbels" | "speelclub" | "rakwis" | "titos" | "ketis" | "aspis" | "andere";

/** Official afdelingen with their standard school years and colour. */
export const AFDELINGEN: {
  id: Afdeling;
  name: string;
  firstGrade: number | null;
  lastGrade: number | null;
  color: string | null;
}[] = [
  {
    id: "ribbels",
    name: "Ribbels",
    firstGrade: 1,
    lastGrade: 2,
    color: "#7b3fa0",
  },
  {
    id: "speelclub",
    name: "Speelclub",
    firstGrade: 3,
    lastGrade: 4,
    color: "#f2b800",
  },
  {
    id: "rakwis",
    name: "Rakwi's",
    firstGrade: 5,
    lastGrade: 6,
    color: "#2e9a48",
  },
  {
    id: "titos",
    name: "Tito's",
    firstGrade: 7,
    lastGrade: 8,
    color: "#d1312f",
  },
  {
    id: "ketis",
    name: "Keti's",
    firstGrade: 9,
    lastGrade: 10,
    color: "#1f6fc5",
  },
  {
    id: "aspis",
    name: "Aspi's",
    firstGrade: 11,
    lastGrade: 12,
    color: "#ee7d1a",
  },
  {
    id: "andere",
    name: "Andere",
    firstGrade: null,
    lastGrade: null,
    color: null,
  },
];

export { AFDELING_EXTRAS, BADGE_CREDIT, isOfficialBadge } from "./official";

/** "ribbels", "titos": a group's part of the URL. */
export const groupSlug = (group: { name: string }) => slugify(group.name);

/** Finds a group by its slug, or by its old numeric id. */
export function findGroup<T extends { id: number; name: string }>(
  groups: T[],
  key: string | undefined | null,
) {
  if (!key) return undefined;
  return /^\d+$/.test(key)
    ? groups.find((g) => g.id === Number(key))
    : groups.find((g) => groupSlug(g) === key);
}

export const afdelingName = (id: Afdeling | null) =>
  AFDELINGEN.find((a) => a.id === id)?.name ?? null;

/** -2…12: 1ste kleuterklas to 6de middelbaar. */
export const GRADES = Array.from({ length: 15 }, (_, i) => i - 2);

const ORDINAL = ["1ste", "2de", "3de", "4de", "5de", "6de"];

/** "3de kleuterklas", "1ste leerjaar", "2de middelbaar". */
export function gradeName(grade: number) {
  if (grade <= 0) return `${ORDINAL[grade + 2]} kleuterklas`;
  if (grade <= 6) return `${ORDINAL[grade - 1]} leerjaar`;
  return `${ORDINAL[grade - 7]} middelbaar`;
}

/** "3de kleuterklas tot 2de leerjaar", "1ste en 2de leerjaar". */
export function formatGrades(first: number | null, last: number | null) {
  if (first === null && last === null) return null;
  const a = first ?? last!;
  const b = last ?? first!;
  if (a === b) return gradeName(a);
  const level = (g: number) => (g <= 0 ? "k" : g <= 6 ? "l" : "m");
  if (level(a) === level(b) && b === a + 1) {
    const [x, y] = [gradeName(a), gradeName(b)];
    return `${x.split(" ")[0]} en ${y}`;
  }
  return `${gradeName(a)} tot ${gradeName(b)}`;
}

/** The Chirojaar runs from September: "2026" for 1 Dec 2026 and for 1 Jun 2027 → 2026. */
export function chirojaar(day: string) {
  const year = Number(day.slice(0, 4));
  return Number(day.slice(5, 7)) >= 9 ? year : year - 1;
}

/**
 * Birth years for a school-year range in a Chirojaar: in September 2026 the
 * 1ste leerjaar was born in 2020.
 */
export function birthYears(
  first: number | null,
  last: number | null,
  year: number,
) {
  if (first === null && last === null) return null;
  const a = first ?? last!;
  const b = last ?? first!;
  return { from: year - 5 - b, to: year - 5 - a };
}

/** "geboren in 2019", "geboren in 2018–2020". */
export function formatBirthYears(range: { from: number; to: number } | null) {
  if (!range) return null;
  return range.from === range.to
    ? `geboren in ${range.from}`
    : `geboren in ${range.from}–${range.to}`;
}

/** Chirojaar label: "2026–2027". */
export const formatChirojaar = (year: number) => `${year}–${year + 1}`;

/** The usual names when an afdeling splits, as suggestions. */
export const SPLIT_SUGGESTIONS: Partial<
  Record<Afdeling, { name: string; gender: "boys" | "girls" }[]>
> = {
  rakwis: [
    { name: "Rakkers", gender: "boys" },
    { name: "Kwiks", gender: "girls" },
  ],
  titos: [
    { name: "Toppers", gender: "boys" },
    { name: "Tippers", gender: "girls" },
  ],
  ketis: [
    { name: "Kerels", gender: "boys" },
    { name: "Tiptiens", gender: "girls" },
  ],
};

/**
 * Only these afdelingen can run split (Rakkers and Kwiks, Toppers and
 * Tippers, Kerels and Tiptiens); Ribbels, Speelclub and Aspi's are always
 * together. A group of our own (no afdeling, or "andere") may split too.
 */
export const canSplit = (afdeling: Afdeling | null) =>
  afdeling === null || afdeling === "andere" || afdeling in SPLIT_SUGGESTIONS;

type Groupish = {
  id: number;
  parentId: number | null;
  name: string;
  afdeling: Afdeling | null;
  gender: "boys" | "girls" | null;
  firstGrade: number | null;
  active: boolean;
};

const AFDELING_ORDER = AFDELINGEN.map((a) => a.id);
const GENDER_ORDER = { boys: 0, girls: 1, mixed: 2 } as const;

/**
 * The one order groups have everywhere: youngest first; within an afdeling
 * boys, then girls, then the whole afdeling (Toppers, Tippers, Tito's).
 */
export function compareGroups(a: Groupish, b: Groupish) {
  const grade = (g: Groupish) => g.firstGrade ?? 99;
  const afdeling = (g: Groupish) =>
    g.afdeling ? AFDELING_ORDER.indexOf(g.afdeling) : AFDELING_ORDER.length;
  return (
    grade(a) - grade(b) ||
    afdeling(a) - afdeling(b) ||
    // A split group's parts come right before it: Toppers, Tippers, Tito's.
    (a.parentId === b.id ? -1 : b.parentId === a.id ? 1 : 0) ||
    GENDER_ORDER[a.gender ?? "mixed"] - GENDER_ORDER[b.gender ?? "mixed"] ||
    a.name.localeCompare(b.name)
  );
}

export const sortGroups = <T extends Groupish>(groups: T[]) =>
  [...groups].sort(compareGroups);

/**
 * Groups as a tree: each group with the parts it can split into (Tito's
 * with Tippers and Toppers). A year runs the group or its parts.
 */
export function groupTree<T extends Groupish>(groups: T[]) {
  const sorted = sortGroups(groups);
  const ids = new Set(sorted.map((g) => g.id));
  const roots = sorted.filter(
    (g) => g.parentId === null || !ids.has(g.parentId),
  );
  return roots.map((root) => {
    const halves = sorted.filter((g) => g.parentId === root.id);
    return {
      whole: root,
      halves,
      afdeling: root.afdeling,
      /** Split this year: the parts run instead of the whole group. */
      split: halves.length > 0 && halves.some((h) => h.active) && !root.active,
    };
  });
}

/** The groups that run this year, in order: a split group's parts, else the group. */
export function runningGroups<T extends Groupish>(groups: T[]) {
  return groupTree(groups).flatMap((node) =>
    node.split
      ? node.halves.filter((h) => h.active)
      : node.whole.active
        ? [node.whole]
        : [],
  );
}

/** Age at the start of the Chirojaar for a school year (1ste leerjaar: 6). */
export const gradeAge = (grade: number) => grade + 5;
