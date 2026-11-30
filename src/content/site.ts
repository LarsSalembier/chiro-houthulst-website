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

export const site = {
  name: "Chiro Sint-Jan Houthulst",
  shortName: "Chiro Houthulst",
  email: "chirohouthulst@hotmail.com",
  address: {
    street: "Jonkershovestraat 101S",
    postalCode: "8650",
    city: "Houthulst",
    directions: "De ingang is rechts van de Carrefour.",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Chiro+Houthulst+Jonkershovestraat+101S+8650+Houthulst",
  },
  socials: {
    facebook: "https://www.facebook.com/chirohouthulst",
    instagram: "https://www.instagram.com/chirohouthulst",
  },
  sunday: { day: "Elke zondag", hours: "14u – 17u" },
  ages: "6 tot 18 jaar",
  membershipFeeEur: 40,
  tshirtPriceEur: 20,
  camp: { dates: "20 tot en met 30 juli", minimumSundays: 5 },
  uniformShop: { name: "de Banier", url: "https://www.debanier.be/" },
  medicalCertificateUrl: "/Geneeskundig Attest Chiro 2022.pdf",
} as const;

export const navigation = [
  { label: "Zondag", href: "/#zondag" },
  { label: "Kalender", href: "/#kalender" },
  { label: "Kamp", href: "/#kamp" },
  { label: "Inschrijven", href: "/#inschrijven" },
  { label: "Tenten huren", href: "/tentverhuur" },
  { label: "Contact", href: "/#contact" },
] as const;

export const home = {
  hero: {
    eyebrow: site.name,
    /** Rendered as: "{lead} {highlight}" with a brush stroke under the highlight, then a line break and {tail}. */
    title: { lead: "Elke", highlight: "zondag", tail: "Chiro." },
    body: `Spelen, ravotten en vrienden maken. Voor jongens en meisjes van ${site.ages}, elke zondag van 14u tot 17u in Houthulst.`,
    primaryCta: { label: "Kom eens proberen", href: "/#zondag" },
    secondaryCta: { label: "Wat staat er gepland?", href: "/#kalender" },
    badge: { top: "6–18", bottom: "jaar" },
    photo: photos.leiding,
  },
  facts: [
    { label: "Wanneer", value: "Zondag 14u – 17u" },
    { label: "Waar", value: "Jonkershovestraat 101S" },
    { label: "Leeftijd", value: site.ages },
    { label: "Lidgeld", value: `€${site.membershipFeeEur} per jaar` },
  ],
  sunday: {
    title: "Een zondag in de Chiro",
    paragraphs: [
      "Elke zondag spelen we van 14u tot 17u, in groepen per leeftijd. Grote spelen op het veld, knutselen, sport: elke week is anders.",
      "Nieuw? Kom gewoon langs. Je mag eerst een paar keer proberen voor je inschrijft.",
    ],
    photo: photos.zondag,
  },
  calendar: {
    title: "Wat staat er gepland",
    empty:
      "Er staan nog geen activiteiten gepland. Het laatste nieuws vind je op",
    emptyLinkLabel: "onze Facebookpagina",
  },
  camp: {
    eyebrow: "Zomerkamp",
    title: `Op kamp van ${site.camp.dates}`,
    paragraphs: [
      "Elf dagen spelen, kampvuren en samen leven: voor veel leden het hoogtepunt van het jaar.",
      `Wie mee wil, komt tijdens het jaar minstens ${site.camp.minimumSundays} keer naar de Chiro. Zo leren de leiding en de andere leden je kennen.`,
    ],
    photo: photos.kampvuur,
  },
  goodToKnow: {
    title: "Goed om te weten",
    items: [
      {
        id: "inschrijven",
        title: "Inschrijven",
        body: `Inschrijven kost €${site.membershipFeeEur} per jaar en doe je op zondag bij de leiding. Daarmee ben je meteen verzekerd.`,
      },
      {
        id: "uniform",
        title: "Uniform",
        body: `Vanaf de Rakwi's draag je een Chiro-uniform. Dat koop je bij ${site.uniformShop.name} (dichtste winkel: Roeselare). Onze eigen T-shirt kost €${site.tshirtPriceEur} en koop je op zondag bij de leiding.`,
        link: { label: "Naar de Banier", href: site.uniformShop.url },
      },
      {
        id: "verzekering",
        title: "Verzekering",
        body: "Leden en leiding zijn verzekerd tijdens alle Chiro-activiteiten en op weg ernaartoe. Een ongeval? Laat een geneeskundig getuigschrift invullen.",
        link: { label: "Alles over de verzekering", href: "/verzekeringen" },
      },
    ],
  },
  tents: {
    title: "Tenten huren",
    body: "Een feest, kamp of evenement? We verhuren onze tenten ook aan verenigingen en particulieren.",
    cta: { label: "Bekijk de tenten", href: "/tentverhuur" },
    photo: photos.tent,
  },
  contact: {
    title: "Contact",
    intro:
      "Een vraag? Spreek ons op zondag aan, stuur een mail of bel de hoofdleiding.",
    mainLeadersTitle: "Hoofdleiding",
    vbsTitle: "Volwassen begeleiding",
    vbsNote: "Voor verhuur en noodgevallen.",
    routeLabel: "Route in Google Maps",
  },
} as const;
