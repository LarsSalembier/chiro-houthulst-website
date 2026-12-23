/**
 * Official Chirojeugd Vlaanderen extras. No imports (but a type) on
 * purpose: the seed runs this file with plain Node.
 */
import type { Afdeling } from "./chiro";

/**
 * The afdelingsfiguren (Chirojeugd Vlaanderen) and the official afdeling
 * badge (kenteken), from Wikimedia Commons: "Moderne afdelingskentekens
 * Chiro", Chirojeugd Vlaanderen vzw, CC BY 2.5.
 *
 * Only suggestions: each afdeling stores its own badge and mascot (filled
 * with these when created), so they can be changed in Websitebeheer.
 */
export const AFDELING_EXTRAS: Partial<
  Record<Afdeling, { mascot: string; badge: string }>
> = {
  ribbels: {
    mascot: "Rupsje Ribbel",
    badge: "/chiro/afdelingsteken-ribbels.png",
  },
  speelclub: {
    mascot: "Flupje Mazzel",
    badge: "/chiro/afdelingsteken-speelclub.png",
  },
  rakwis: { mascot: "Sjoepap", badge: "/chiro/afdelingsteken-rakwis.png" },
  titos: {
    mascot: "Flamm en Spetter",
    badge: "/chiro/afdelingsteken-titos.png",
  },
  ketis: { mascot: "Bo Bever", badge: "/chiro/afdelingsteken-ketis.png" },
  aspis: { mascot: "Freek De Egel", badge: "/chiro/afdelingsteken-aspis.png" },
};

export const BADGE_CREDIT = {
  text: "Afdelingskentekens: Chirojeugd Vlaanderen, CC BY 2.5, via Wikimedia Commons",
  url: "https://commons.wikimedia.org/wiki/File:Moderne_afdelingskentekens_Chiro.png",
};

/** The official badges need their credit line. */
export const isOfficialBadge = (url: string | null | undefined) =>
  Boolean(url?.startsWith("/chiro/afdelingsteken-"));
