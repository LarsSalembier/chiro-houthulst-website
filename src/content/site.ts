import { DEFAULT_CAMP } from "~/features/camp/countdown";
import type { SiteSettings } from "~/features/settings/schema";

/**
 * All public-site copy and photos in one place.
 *
 * Shaped like the future CMS content model (site settings, photos with alt
 * text, homepage sections) so moving it into the editor is a copy job.
 */

export type Photo = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

const UPLOADS = "https://o3x7nz292y.ufs.sh/f/9igZHUjyeBOx";

export const photos = {
  leiding: {
    src: `${UPLOADS}fzT7N1nsk5mUnuYoVwLhe9EtXTpIW3KqxRFi`,
    alt: "De leidingsploeg in hun bordeaux Chiro-truien op een grasveld",
    width: 1440,
    height: 1080,
  },
  zondag: {
    src: `${UPLOADS}Wcz6EUKtCqYzi3O4MHg1EXoT5U9vkldDnSej`,
    alt: "Leden spelen een spel op het grasveld",
    width: 960,
    height: 720,
  },
  kampvuur: {
    src: `${UPLOADS}gePVg0rqKXTNnk8OeDP5t9HQuFpmAbJi6vla`,
    alt: "Leden en leiding rond het kampvuur",
    width: 1440,
    height: 1080,
  },
  vuur: {
    src: `${UPLOADS}1OomRMbaMohK9l85AX37ruCBUmRDENkbQaYO`,
    alt: "Een groep leden lacht naar de camera bij een vuur",
    width: 1600,
    height: 1200,
  },
  spaghetti: {
    src: `${UPLOADS}tyWF1i4pCQiSz4dKhcN86bWYIM7Fn2Au9lvD`,
    alt: "Leiding schept spaghetti op tijdens het spaghettifestijn",
    width: 1080,
    height: 727,
  },
  tent: {
    src: `${UPLOADS}zEbvPhIKqudxXCTB8HOpYL3ZlvE0fDAn24be`,
    alt: "Een witte en gele feesttent van de Chiro op een grasveld",
    width: 2048,
    height: 1365,
  },
} satisfies Record<string, Photo>;

/**
 * Fixed identity. Contact details, prices, camp dates and the Chiroheem's
 * address are editable in beheer: see `getSiteSettings()`.
 */
export const site = {
  name: "Chiro Sint-Jan Houthulst",
  shortName: "Chiro Houthulst",
} as const;

/**
 * An editable photo: known photos keep their size, uploads get 4:3. Null
 * when none is set (an unseeded site).
 */
function photoOf(src: string, alt: string): Photo | null {
  if (!src) return null;
  const known = Object.values(photos).find((p) => p.src === src);
  return {
    src,
    alt: alt || known?.alt || "",
    width: known?.width ?? 1440,
    height: known?.height ?? 1080,
  };
}

const campMonth = new Intl.DateTimeFormat("nl-BE", {
  month: "long",
  timeZone: "UTC",
});

/** "20 tot en met 30 juli", from "07-20" and "07-30". */
export function formatCampDates(start: string, end: string) {
  const date = (md: string) => new Date(`2000-${md}T12:00:00Z`);
  const day = (md: string) => Number(md.slice(3, 5));
  const sameMonth = start.slice(0, 2) === end.slice(0, 2);
  return sameMonth
    ? `${day(start)} tot en met ${day(end)} ${campMonth.format(date(end))}`
    : `${day(start)} ${campMonth.format(date(start))} tot en met ${day(end)} ${campMonth.format(date(end))}`;
}

/** "14u", "14u30" from "14:30". */
export function formatHour(time: string) {
  const [h, m] = time.split(":") as [string, string];
  return `${Number(h)}u${m === "00" ? "" : m}`;
}

/** The settings and derived facts the homepage copy depends on. */
type CopySettings = SiteSettings & {
  /** From the Chirozondag series; null without one. */
  sundayHours: { start: string; end: string | null } | null;
  /** From the youngest group running this year. */
  minimumAge: number | null;
  /** First and last day ("MM-DD") of the camp in the calendar, if any. */
  camp: { start: string; end: string; description: string | null } | null;
};

/** "van 14u tot 17u", or "elke zondag" when the hours aren't known. */
export function formatSundayHours(hours: CopySettings["sundayHours"]) {
  if (!hours) return "elke zondag";
  return hours.end
    ? `van ${formatHour(hours.start)} tot ${formatHour(hours.end)}`
    : `vanaf ${formatHour(hours.start)}`;
}

const paragraphs = (text: string) =>
  text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

export const navigation = [
  { label: "Zondag", href: "/#zondag" },
  { label: "Afdelingen", href: "/afdelingen" },
  { label: "Kalender", href: "/kalender" },
  { label: "Kamp", href: "/#kamp" },
  { label: "Verzekering", href: "/verzekeringen" },
  { label: "Verhuur", href: "/tentverhuur" },
  { label: "Contact", href: "/#contact" },
] as const;

export const homeCopy = (settings: CopySettings) => ({
  hero: {
    /** Rendered as: "{lead} {highlight}" with a brush stroke under the highlight, then a line break and {tail}. */
    title: {
      lead: settings.heroLead,
      highlight: settings.heroHighlight,
      tail: settings.heroTail,
    },
    body: settings.heroBody.replaceAll(
      "{uren}",
      formatSundayHours(settings.sundayHours),
    ),
    primaryCta: { label: "Kom eens proberen", href: "/#zondag" },
    secondaryCta: { label: "Kalender", href: "/kalender" },
    photo: photoOf(settings.heroPhoto, settings.heroPhotoAlt),
  },
  sunday: {
    title: settings.sundayTitle,
    paragraphs: paragraphs(settings.sundayText),
    photo: photoOf(settings.sundayPhoto, settings.sundayPhotoAlt),
  },
  calendar: {
    title: "Wat staat er gepland",
    empty:
      "Er staan nog geen activiteiten gepland. Het laatste nieuws staat altijd eerst op Facebook.",
    emptyCta: "Volg ons op Facebook",
    news: "Wijzigingen en het laatste nieuws staan altijd eerst op",
    newsLink: "onze Facebookpagina",
    loadError: "De kalender kon niet geladen worden.",
    fullCalendar: "Bekijk de volledige kalender",
  },
  camp: {
    title: settings.campTitle,
    paragraphs: [
      ...paragraphs(
        settings.campText.replaceAll(
          "{kampdata}",
          settings.camp
            ? formatCampDates(settings.camp.start, settings.camp.end)
            : formatCampDates(
                DEFAULT_CAMP.startMonthDay,
                DEFAULT_CAMP.endMonthDay,
              ),
        ),
      ),
    ].filter(Boolean),
    /** The camp activity's own description (who may come along…). */
    more: paragraphs(settings.camp?.description ?? ""),
    photo: photoOf(settings.campPhoto, settings.campPhotoAlt),
  },
  goodToKnow: {
    title: "Goed om te weten",
    items: [
      {
        id: "inschrijven",
        title: "Inschrijven",
        field: "knowSignUp" as const,
        body: settings.knowSignUp,
      },
      {
        id: "uniform",
        title: "Uniform",
        field: "knowUniform" as const,
        body: settings.knowUniform,
        link: settings.uniformShopUrl
          ? {
              label: `Naar de website van ${settings.uniformShopName || "de winkel"}`,
              href: settings.uniformShopUrl,
            }
          : undefined,
      },
      {
        id: "verzekering",
        title: "Verzekering",
        field: "knowInsurance" as const,
        body: settings.knowInsurance,
        link: { label: "Lees wat de verzekering dekt", href: "/verzekeringen" },
      },
    ],
  },
  tents: {
    title: settings.tentsTitle,
    body: settings.tentsText,
    cta: { label: "Bekijk het aanbod", href: "/tentverhuur" },
    photo: photoOf(settings.tentsPhoto, settings.tentsPhotoAlt),
  },
  contact: {
    title: "Contact",
    intro: settings.contactIntro,
    mainLeadersTitle: "Hoofdleiding",
    vbsTitle: "Volwassen begeleiding",
    loadError: "De telefoonnummers konden niet geladen worden.",
  },
});
