import { z } from "zod";
import { BRAND_COLOR } from "./brand";

/**
 * Chiro details editable in beheer (Gegevens). Stored as one JSON value, so
 * adding a field needs no migration: give it a default here.
 * The Chiroheem's address is the home location (beheer → Locaties).
 */

const monthDay = z
  .string()
  .regex(/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, "Gebruik MM-DD");
const url = z
  .string()
  .trim()
  .max(2000)
  .refine((v) => v === "" || /^(https?:\/\/|\/)\S+/.test(v), "Ongeldige link");

const text = (max: number) => z.string().trim().max(max);
const photo = z
  .string()
  .trim()
  .max(2000)
  .refine((v) => /^(https?:\/\/|\/)\S+/.test(v), "Kies een foto");

/**
 * Homepage copy and photos. `{uren}` in the hero text becomes the Sunday
 * hours, `{kampdata}` in the camp text the camp dates.
 */
const homeShape = {
  heroLead: text(30),
  heroHighlight: text(30),
  heroTail: text(30),
  heroBody: text(300),
  heroPhoto: photo,
  heroPhotoAlt: text(200),
  sundayTitle: text(80),
  sundayText: text(2000),
  sundayPhoto: photo,
  sundayPhotoAlt: text(200),
  campTitle: text(80),
  campText: text(2000),
  campPhoto: photo,
  campPhotoAlt: text(200),
  tentsTitle: text(80),
  tentsText: text(1000),
  tentsPhoto: photo,
  tentsPhotoAlt: text(200),
  contactIntro: text(500),
};

export const siteSettingsSchema = z.object({
  email: z.email("Ongeldig e-mailadres").trim().max(255),
  phone: z.string().trim().max(30),
  facebookUrl: url,
  instagramUrl: url,
  /** @deprecated In the "Goed om te weten" texts now (knowSignUp). */
  membershipFeeEur: z.number().min(0).max(1000),
  tshirtPriceEur: z.number().min(0).max(1000),
  campStart: monthDay,
  campEnd: monthDay,
  /** Who may come along, as shown on the homepage. Empty: not shown. */
  /** @deprecated Now in the camp activity's description. */
  campCondition: z.string().trim().max(500),
  uniformShopName: z.string().trim().max(100),
  uniformShopUrl: url,
  medicalCertificateUrl: url,
  /** The Verzekering page. One line per item in the lists; {email} becomes the Chiro's e-mail. */
  insuranceIntro: text(500),
  insuranceWhen: text(2000),
  insuranceSteps: text(2000),
  insuranceCoverage: z
    .array(z.object({ title: text(100).min(1), body: text(1500) }))
    .max(10),
  insuranceLinks: z
    .array(
      z.object({
        label: text(100).min(1),
        url: url.refine((v) => v !== "", "Geef een link"),
      }),
    )
    .max(10),
  /** "Goed om te weten" on the homepage, edited on the page itself. */
  knowSignUp: text(600),
  knowUniform: text(600),
  knowInsurance: text(600),
  /** Who stands at Contact, and at the rentals page. */
  contactRoles: z.array(z.enum(["hoofdleiding", "vb"])).max(2),
  rentalsRoles: z.array(z.enum(["hoofdleiding", "vb"])).max(2),
  /** The site's main colour (buttons, links, the camp band), "#rrggbb". */
  brandColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Kies een kleur")
    .transform((v) => v.toLowerCase()),
  /** Show who leads which afdeling (off: a surprise until announced). */
  showLeidingsboom: z.boolean(),
  /** A photo of the hoofdleiding together, above the leiding at Afdelingen. */
  hoofdleidingPhoto: url,
  /** The printed year calendar, as uploaded; empty when there is none. */
  calendarPdfUrl: url,
  calendarPdfLabel: z.string().trim().max(80),
  ...homeShape,
});

export type SiteSettings = z.infer<typeof siteSettingsSchema>;

/**
 * What an unseeded site has: nothing. The real values come from the seed
 * (src/server/seed/settings.ts) and Websitebeheer; the page leaves out
 * whatever is empty. Only the brand colour has a value, as the CSS needs one.
 */
export const defaultSiteSettings: SiteSettings = {
  email: "",
  phone: "",
  facebookUrl: "",
  instagramUrl: "",
  membershipFeeEur: 0,
  tshirtPriceEur: 0,
  campStart: "",
  campEnd: "",
  campCondition: "",
  uniformShopName: "",
  uniformShopUrl: "",
  medicalCertificateUrl: "",
  insuranceIntro: "",
  insuranceWhen: "",
  insuranceSteps: "",
  insuranceCoverage: [],
  insuranceLinks: [],
  knowSignUp: "",
  knowUniform: "",
  knowInsurance: "",
  contactRoles: [],
  rentalsRoles: [],
  brandColor: BRAND_COLOR,
  showLeidingsboom: false,
  hoofdleidingPhoto: "",
  calendarPdfUrl: "",
  calendarPdfLabel: "",
  heroLead: "",
  heroHighlight: "",
  heroTail: "",
  heroBody: "",
  heroPhoto: "",
  heroPhotoAlt: "",
  sundayTitle: "",
  sundayText: "",
  sundayPhoto: "",
  sundayPhotoAlt: "",
  campTitle: "",
  campText: "",
  campPhoto: "",
  campPhotoAlt: "",
  tentsTitle: "",
  tentsText: "",
  tentsPhoto: "",
  tentsPhotoAlt: "",
  contactIntro: "",
};

/** Texts that were once the default: saved copies follow the new one. */
const OLD_DEFAULTS: Partial<Record<keyof SiteSettings, string[]>> = {
  campText: [
    "Van {kampdata} zijn we samen weg, met grote spelen overdag en het kampvuur 's avonds: voor veel leden het hoogtepunt van het jaar.",
    "Tien dagen samen weg met je afdeling en je leiding, in een kampplaats die we pas kort op voorhand verklappen. Dit jaar van {kampdata}.",
  ],
  tentsTitle: ["Tent huren"],
  tentsText: [
    "We verhuren onze tenten aan zowel verenigingen als particulieren, voor een feest, kamp of evenement.",
  ],
};

/** Stored values over the (empty) defaults; invalid fields are left out. */
export function mergeSettings(stored: unknown): SiteSettings {
  const result: Record<string, unknown> = { ...defaultSiteSettings };
  if (stored && typeof stored === "object") {
    for (const [key, schema] of Object.entries(siteSettingsSchema.shape)) {
      const parsed = schema.safeParse((stored as Record<string, unknown>)[key]);
      const old = OLD_DEFAULTS[key as keyof SiteSettings];
      if (parsed.success && !old?.includes(parsed.data as string))
        result[key] = parsed.data;
    }
  }
  return result as SiteSettings;
}

export type HomeAddress = {
  name: string;
  street: string;
  postalCode: string;
  city: string;
  directions: string | null;
  /** A Google Maps link picked by hand in beheer, if any. */
  mapsUrl: string | null;
};
