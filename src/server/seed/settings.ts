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
  return `Je schrijft in op zondag bij de leiding. Het lidgeld is €${fee} per jaar, en vanaf dan ben je ook verzekerd.`;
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
  ...HOME,
};
