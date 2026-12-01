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
  ages: "vanaf 6 jaar",
  membershipFeeEur: 40,
  tshirtPriceEur: 20,
  camp: {
    dates: "20 tot en met 30 juli",
    /** Same dates every year, as "MM-DD". Drives the countdown. */
    start: "07-20",
    end: "07-30",
    minimumSundays: 5,
  },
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
    /** Rendered as: "{lead} {highlight}" with a brush stroke under the highlight, then a line break and {tail}. */
    title: { lead: "Elke", highlight: "zondag", tail: "Chiro." },
    body: "Spelen, ravotten en vrienden maken, van 14u tot 17u in ons Chiroheem in Houthulst.",
    primaryCta: { label: "Kom eens proberen", href: "/#zondag" },
    secondaryCta: { label: "Wat staat er gepland?", href: "/#kalender" },
    badge: { top: "vanaf", bottom: "6 jaar" },
    photo: photos.leiding,
  },
  sunday: {
    title: "Een zondag in de Chiro",
    paragraphs: [
      "We spelen in groepen per leeftijd: grote spelen op het veld, knutselen, sport. Elke week is anders.",
      "Ben je nieuw, kom dan gewoon langs. Je mag eerst een paar keer proberen voor je inschrijft.",
    ],
    photo: photos.zondag,
    photosNote: "Foto's van onze zondagen en kampen staan op",
    photosLink: "Instagram",
  },
  calendar: {
    title: "Wat staat er gepland",
    empty:
      "Er staan nog geen activiteiten gepland. Het laatste nieuws staat altijd eerst op Facebook.",
    emptyCta: "Volg ons op Facebook",
    news: "Wijzigingen en het laatste nieuws staan altijd eerst op",
    newsLink: "onze Facebookpagina",
    loadError: "De kalender kon niet geladen worden.",
  },
  camp: {
    title: "Elke zomer op kamp",
    paragraphs: [
      `Van ${site.camp.dates} zijn we samen weg, met grote spelen overdag en het kampvuur 's avonds: voor veel leden het hoogtepunt van het jaar.`,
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
        body: `Je schrijft in op zondag bij de leiding. Het lidgeld is €${site.membershipFeeEur} per jaar, en vanaf dan ben je ook verzekerd.`,
      },
      {
        id: "uniform",
        title: "Uniform",
        body: `Vanaf de Rakwi's draag je een Chiro-uniform. Dat koop je bij ${site.uniformShop.name} (dichtste winkel: Roeselare). Onze eigen T-shirt kost €${site.tshirtPriceEur} en koop je op zondag bij de leiding.`,
        link: {
          label: "Naar de website van de Banier",
          href: site.uniformShop.url,
        },
      },
      {
        id: "verzekering",
        title: "Verzekering",
        body: "Leden en leiding zijn verzekerd tijdens elke Chiro-activiteit, en ook onderweg naar de Chiro en terug naar huis.",
        link: { label: "Lees wat de verzekering dekt", href: "/verzekeringen" },
      },
    ],
  },
  tents: {
    title: "Tenten huren",
    body: "We verhuren onze tenten aan zowel verenigingen als particulieren, voor een feest, kamp of evenement.",
    cta: { label: "Bekijk de tenten", href: "/tentverhuur" },
    photo: photos.tent,
  },
  contact: {
    title: "Contact",
    intro:
      "Met een vraag kan je ons op zondag aanspreken, een mail sturen of de hoofdleiding bellen.",
    mainLeadersTitle: "Hoofdleiding",
    vbsTitle: "Volwassen begeleiding",
    routeLabel: "Route in Google Maps",
    loadError: "De telefoonnummers konden niet geladen worden.",
  },
} as const;
