/**
 * The general details and copy of the site (Websitebeheer → Algemeen,
 * Homepage, Verzekering): what the seed writes. The code itself has no
 * fallbacks; an unseeded site shows these fields empty.
 *
 * The general phone number is a person's, so it comes from the
 * uncommitted leiding file (`phone`), not from here.
 *
 * Imports use .ts paths so plain Node can run this file too.
 */
import { BRAND_COLOR } from "../../features/settings/brand.ts";
import type { SiteSettings } from "../../features/settings/schema.ts";

const UPLOADS = "https://o3x7nz292y.ufs.sh/f/9igZHUjyeBOx";

function signUpText(fee: number) {
  return `Je kan je elke zondag inschrijven bij de leiding. Het lidgeld is €${fee} per jaar, en vanaf dan ben je ook verzekerd.`;
}
function uniformText(shop: string, tshirt: number) {
  return `Vanaf de Rakwi's draag je een Chiro-uniform. Dat koop je bij ${shop} (dichtste winkel: Roeselare). Onze eigen T-shirts kosten €${tshirt} en koop je op zondag bij de leiding.`;
}

const HOME = {
  heroLead: "Elke",
  heroHighlight: "zondag",
  heroTail: "Chiro.",
  heroBody:
    "Spelen, ravotten en vrienden maken, {uren} in ons Chiroheem in Houthulst.",
  heroPhoto: `${UPLOADS}fzT7N1nsk5mUnuYoVwLhe9EtXTpIW3KqxRFi`,
  heroPhotoAlt: "De leidingsploeg in hun bordeaux Chiro-truien op een grasveld",
  sundayTitle: "Hoe gaat dat dan?",
  sundayText:
    "Op zondag speel je met vriendjes en vriendinnetjes van je leeftijd, in je eigen afdeling en met je eigen leiding. De ene week is het een groot spel op het veld, de andere week een tocht of een knutselnamiddag.\n\nBen je nieuw? Kom gerust eens proberen voor je inschrijft.",
  sundayPhoto: `${UPLOADS}Wcz6EUKtCqYzi3O4MHg1EXoT5U9vkldDnSej`,
  sundayPhotoAlt: "Leden spelen een spel op het grasveld",
  campTitle: "Elke zomer op kamp",
  campText:
    "Tien dagen samenleven met je beste vriendjes en vriendinnetjes, je afdeling en je leiding. Spelen tot je moe bent en zingen tot je stem weg is. Voor veel leden de mooiste dagen van het jaar.",
  campPhoto: `${UPLOADS}gePVg0rqKXTNnk8OeDP5t9HQuFpmAbJi6vla`,
  campPhotoAlt: "Leden en leiding rond het kampvuur",
  tentsTitle: "Onze tenten huren",
  tentsText: "Een feest, een kamp of een evenement? Onze tenten staan klaar.",
  // Also the photo at the top of /tentverhuur. Change it in Websitebeheer →
  // Homepage ("Foto wijzigen").
  tentsPhoto: `${UPLOADS}zEbvPhIKqudxXCTB8HOpYL3ZlvE0fDAn24be`,
  tentsPhotoAlt: "Een witte en gele feesttent van de Chiro op een grasveld",
  contactIntro:
    "Met een vraag kan je ons op zondag aanspreken, een mail sturen of de hoofdleiding bellen.",
};

export const SETTINGS_SEED: SiteSettings = {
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
    "Onderweg naar de Chiro (of naar een activiteit) en terug naar huis.",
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
      body: "Raakt je kind gewond tijdens de Chiro of onderweg ernaartoe, dan betaalt de Chiroverzekering de medische kosten terug die het ziekenfonds niet terugbetaalt.",
    },
    {
      title: "Brillen en lenzen",
      body: "Enkel verzekerd als ze stukgaan bij een ongeval waarbij je kind zelf ook gewond raakt, met een geneeskundig getuigschrift van de dokter. Gaat alleen de bril stuk, dan is dat niet verzekerd.",
    },
    {
      title: "Kleren, fietsen, gsm's en auto's",
      body: "Niet verzekerd, ook niet als ze tijdens de Chiro kapotgaan of verloren raken. Heeft iemand anders de schade veroorzaakt, dan betaalt de familiale verzekering van die persoon.",
    },
    {
      title: "Schade aan anderen",
      body: "Maakt je kind tijdens de Chiro iets van iemand anders stuk, dan betaalt je eigen familiale verzekering. Heb je geen familiale, dan doet de Chiroverzekering dat in de plaats. Je betaalt dan zelf de vrijstelling, net zoals bij een familiale.",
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
  ...HOME,
};
