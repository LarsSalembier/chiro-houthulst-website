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

const UPLOADS = "https://o3x7nz292y.ufs.sh/f/9igZHUjyeBOx";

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

const defaultHome = {
  heroLead: "Elke",
  heroHighlight: "zondag",
  heroTail: "Chiro.",
  heroBody:
    "Spelen, ravotten en vrienden maken, {uren} in ons Chiroheem in Houthulst.",
  heroPhoto: `${UPLOADS}fzT7N1nsk5mUnuYoVwLhe9EtXTpIW3KqxRFi`,
  heroPhotoAlt: "De leidingsploeg in hun bordeaux Chiro-truien op een grasveld",
  sundayTitle: "Een zondag in de Chiro",
  sundayText:
    "Op zondag speel je met je eigen afdeling: kinderen van je leeftijd, met dezelfde leiding het hele jaar. De ene week is het een groot spel op het veld, de andere week een tocht, een knutselnamiddag of een sportdag. Vuile kleren horen erbij.\n\nBen je nieuw? Kom gewoon langs. Je mag eerst een paar keer meespelen voor je je inschrijft.",
  sundayPhoto: `${UPLOADS}Wcz6EUKtCqYzi3O4MHg1EXoT5U9vkldDnSej`,
  sundayPhotoAlt: "Leden spelen een spel op het grasveld",
  campTitle: "Elke zomer op kamp",
  campText:
    "Tien dagen samen weg met je afdeling en je leiding: spelen tot je moe bent, liedjes tot je stem weg is en elke dag iets nieuws. Voor veel leden zijn het de mooiste dagen van het jaar.",
  campPhoto: `${UPLOADS}gePVg0rqKXTNnk8OeDP5t9HQuFpmAbJi6vla`,
  campPhotoAlt: "Leden en leiding rond het kampvuur",
  tentsTitle: "Onze tenten huren",
  tentsText: "Een feest, een kamp of een evenement? Onze tenten staan klaar.",
  tentsPhoto: `${UPLOADS}zEbvPhIKqudxXCTB8HOpYL3ZlvE0fDAn24be`,
  tentsPhotoAlt: "Een witte en gele feesttent van de Chiro op een grasveld",
  contactIntro:
    "Met een vraag kan je ons op zondag aanspreken, een mail sturen of de hoofdleiding bellen.",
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

export const defaultSiteSettings: SiteSettings = {
  email: "chirohouthulst@hotmail.com",
  phone: "",
  facebookUrl: "https://www.facebook.com/chirohouthulst",
  instagramUrl: "https://www.instagram.com/chirohouthulst",
  membershipFeeEur: 40,
  tshirtPriceEur: 20,
  campStart: "07-20",
  campEnd: "07-30",
  campCondition:
    "Wie mee wil, komt tijdens het jaar minstens 5 keer naar de Chiro. Zo leren de leiding en de andere leden je kennen.",
  uniformShopName: "de Banier",
  uniformShopUrl: "https://www.debanier.be/",
  medicalCertificateUrl: "/Geneeskundig Attest Chiro 2022.pdf",
  contactRoles: ["hoofdleiding", "vb"],
  rentalsRoles: ["hoofdleiding", "vb"],
  brandColor: BRAND_COLOR,
  showLeidingsboom: true,
  knowSignUp: signUpText(40),
  knowUniform: uniformText("de Banier", 20),
  knowInsurance:
    "Leden en leiding zijn verzekerd tijdens elke Chiro-activiteit, en ook onderweg naar de Chiro en terug naar huis.",
  insuranceIntro:
    "Wie ingeschreven is in de Chiro, is verzekerd via Chirojeugd Vlaanderen.",
  insuranceWhen: [
    "Tijdens elke Chiro-activiteit: op zondag, maar ook op weekend en op kamp.",
    "Onderweg naar de Chiro en terug naar huis.",
    "In het buitenland, als we met de Chiro over de grens gaan.",
    "Dat geldt voor leden, leiding en (tijdelijke) vrijwilligers.",
  ].join("\n"),
  insuranceSteps: [
    "Download het geneeskundig getuigschrift en print het af.",
    "Laat het getuigschrift invullen door de dokter.",
    "Geef het af aan de leiding of mail een scan naar {email}. Vermeld de naam van je kind en wat er gebeurd is.",
  ].join("\n"),
  insuranceCoverage: [
    {
      title: "Medische kosten na een ongeval",
      body: "Kosten door een ongeval tijdens de Chiro of onderweg worden terugbetaald, voor zover het ziekenfonds ze niet terugbetaalt.",
    },
    {
      title: "Schade aan anderen",
      body: "Breekt je kind tijdens de Chiro bijvoorbeeld een ruit, dan loopt dat via je eigen familiale verzekering. Heb je er geen, dan komt de Chiroverzekering tussen. Net zoals bij een familiale betaal je dan zelf een franchise van €307,17.",
    },
    {
      title: "Wat niet verzekerd is",
      body: "Persoonlijke spullen zoals een fiets, gsm of kledij, en schade aan auto's of andere voertuigen vallen niet onder de Chiroverzekering. Heeft iemand anders de schade aantoonbaar veroorzaakt, dan kan je die verhalen op de familiale verzekering van die persoon. Heeft die er geen, dan komt de Chiroverzekering wel tussen.",
    },
  ],
  insuranceLinks: [
    {
      label: "Alles over de Chiroverzekering",
      url: "https://chiro.be/verzekeringen",
    },
    {
      label: "Weet je het? Verzekeringen",
      url: "https://chiro.be/weet-je-het-verzekeringen",
    },
    {
      label: "Veelgestelde vragen over de verzekering",
      url: "https://chiro.be/faq-verzekeringen",
    },
  ],
  hoofdleidingPhoto: "",
  calendarPdfUrl: "",
  calendarPdfLabel: "",
  ...defaultHome,
};

/** Stored values over the defaults; invalid or missing fields fall back. */
function signUpText(fee: number) {
  return `Je schrijft in op zondag bij de leiding. Het lidgeld is €${fee} per jaar, en vanaf dan ben je ook verzekerd.`;
}
function uniformText(shop: string, tshirt: number) {
  return `Vanaf de Rakwi's draag je een Chiro-uniform. Dat koop je bij ${shop} (dichtste winkel: Roeselare). Onze eigen T-shirts kosten €${tshirt} en koop je op zondag bij de leiding.`;
}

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
  // Saved before "Goed om te weten" was editable: write the texts with the
  // fees that were set then.
  const saved = (stored ?? {}) as Record<string, unknown>;
  if (stored && typeof stored === "object") {
    if (!("knowSignUp" in saved))
      result.knowSignUp = signUpText(result.membershipFeeEur as number);
    if (!("knowUniform" in saved))
      result.knowUniform = uniformText(
        result.uniformShopName as string,
        result.tshirtPriceEur as number,
      );
  }
  return result as SiteSettings;
}

export type HomeAddress = {
  name: string;
  street: string;
  postalCode: string;
  city: string;
  directions: string | null;
  mapsUrl: string;
};

export const defaultHomeAddress: HomeAddress = {
  name: "Chiroheem",
  street: "Jonkershovestraat 101S",
  postalCode: "8650",
  city: "Houthulst",
  directions: "De ingang is rechts van de Carrefour.",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Chiro+Houthulst+Jonkershovestraat+101S+8650+Houthulst",
};
