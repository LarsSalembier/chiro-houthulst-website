import { chirojaar } from "~/features/age-groups/chiro";
import { today } from "~/features/calendar/time";
import type { PersonRole } from "./types";

type Profile = {
  role: PersonRole | null;
  roleSince: number | null;
  birthYear: number | null;
  chiroSince: number | null;
  study: string | null;
  favoriteAdventure: string | null;
  favoriteSong: string | null;
  funFact: string | null;
};

/** Dutch ordinals: 1ste, 2de … 7de, 8ste, 9de … 19de, 20ste and up. */
export function ordinal(n: number) {
  return `${n}${n === 1 || n === 8 || n >= 20 ? "ste" : "de"}`;
}

/** The nth year of something that started in Chirojaar `since`. */
export const nthYear = (since: number, year = chirojaar(today())) =>
  Math.max(1, year - since + 1);

/**
 * A person's kaartje as label/value lines, in the order of the printed
 * cards. Ages count per Chirojaar, so they grow every September.
 */
export function profileFacts(p: Profile, year = chirojaar(today())) {
  const facts: { label: string; value: string }[] = [];
  if (p.birthYear)
    facts.push({ label: "Leeftijd", value: `${year - p.birthYear} jaar` });
  if (p.study) facts.push({ label: "Studie", value: p.study });
  if (p.chiroSince) {
    facts.push({
      label: "Jaren Chiro",
      value: `${ordinal(nthYear(p.chiroSince, year))} jaar`,
    });
  }
  if (p.role === "hoofdleiding" && p.roleSince) {
    facts.push({
      label: "Hoofdleiding",
      value: `${ordinal(nthYear(p.roleSince, year))} jaar`,
    });
  }
  if (p.favoriteAdventure) {
    facts.push({ label: "Leukste Chiro-avontuur", value: p.favoriteAdventure });
  }
  if (p.favoriteSong)
    facts.push({ label: "Favoriete Chirolied", value: p.favoriteSong });
  if (p.funFact) facts.push({ label: "Weetje", value: p.funFact });
  return facts;
}

export const hasProfile = (p: Profile) => profileFacts(p).length > 0;
