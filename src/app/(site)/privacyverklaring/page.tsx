import { type Metadata } from "next";
import { Mail, Phone } from "lucide-react";
import { telHref } from "~/components/site/contact-list";
import { Prose } from "~/components/site/prose";
import { getSiteSettings } from "~/features/settings/queries";
import { pageMetadata } from "~/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Privacyverklaring",
  description:
    "Hoe Chiro Sint-Jan Houthulst omgaat met de gegevens van leden, ouders, leiding en bezoekers.",
  path: "/privacyverklaring",
});

export default async function Privacyverklaring() {
  const { email, phone, home } = await getSiteSettings();
  return (
    <Prose>
      <h1>Privacyverklaring</h1>
      <p className="text-base">Laatst bijgewerkt op 23 december 2026</p>
      <p className="lead">
        Chiro Sint-Jan Houthulst gaat zorgvuldig om met je persoonsgegevens.
        Hier lees je welke gegevens we verwerken, waarom, hoe lang, en wat je
        rechten zijn.
      </p>

      <h2>Kort</h2>
      <ul>
        <li>
          We verwerken alleen de gegevens die we nodig hebben voor onze werking,
          en alleen voor het doel waarvoor we ze vroegen.
        </li>
        <li>Als we toestemming nodig hebben, vragen we die uitdrukkelijk.</li>
        <li>
          We beveiligen je gegevens met passende technische en organisatorische
          maatregelen.
        </li>
        <li>
          We geven geen gegevens aan anderen, tenzij dat nodig is voor onze
          werking (bijvoorbeeld de verzekering of subsidies) of de wet het
          vraagt.
        </li>
        <li>
          Op deze website volgen we bezoekers niet: geen advertenties, geen
          statistieken, geen tracking.
        </li>
      </ul>

      <h2>Wie is verantwoordelijk?</h2>
      <p>
        Chiro Sint-Jan Houthulst is verantwoordelijk voor de verwerking van je
        persoonsgegevens. Voor de gegevens die Chirojeugd Vlaanderen ons vraagt
        (bijvoorbeeld voor de verzekering), werken we in hun opdracht en zijn
        zij verantwoordelijk. Met vragen kan je bij allebei terecht:
      </p>
      <div className="not-prose my-10 grid gap-10 sm:grid-cols-2">
        <PrivacyContact
          name="Chiro Sint-Jan Houthulst"
          lines={
            home
              ? [home.street, `${home.postalCode} ${home.city}`.trim()].filter(
                  Boolean,
                )
              : []
          }
          email={email}
          phone={phone}
        />
        <PrivacyContact
          name="Chirojeugd Vlaanderen"
          lines={["Kipdorp 30", "2000 Antwerpen"]}
          email="privacy@chiro.be"
          phone="03 231 07 95"
        />
      </div>

      <h2>Leden en ouders</h2>
      <p>
        Voor leden en hun ouders of voogden verwerken we gegevens voor deze
        doelen, op deze rechtsgronden:
      </p>
      <table>
        <thead>
          <tr>
            <th scope="col">Doel</th>
            <th scope="col">Rechtsgrond</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Deelnemen aan de activiteiten</td>
            <td>Uitvoering overeenkomst</td>
          </tr>
          <tr>
            <td>
              Je informeren over onze werking (nieuwsbrieven, uitnodigingen)
            </td>
            <td>Uitvoering overeenkomst</td>
          </tr>
          <tr>
            <td>Zo goed mogelijk zorgen voor de gezondheid van de leden</td>
            <td>Uitdrukkelijke toestemming (medische fiche)</td>
          </tr>
          <tr>
            <td>Subsidies aanvragen bij de overheid</td>
            <td>Wettelijke verplichting</td>
          </tr>
          <tr>
            <td>Ons archief, om de geschiedenis van onze groep te bewaren</td>
            <td>Gerechtvaardigd belang</td>
          </tr>
        </tbody>
      </table>
      <p>Daarvoor kunnen we deze gegevens vragen en bewaren:</p>
      <ul>
        <li>Identiteit: naam en voornaam</li>
        <li>Contact: adres, telefoonnummer en e-mailadres</li>
        <li>
          Persoonlijke kenmerken: geslacht of gender, geboortedatum, dieet
        </li>
        <li>
          Chirowerking: AD-nummer, afdeling, deelname, betaling van lidgeld en
          kamp, functies in de groep
        </li>
        <li>
          Gezondheid: aandoeningen of allergieën waar we rekening mee moeten
          houden, en toestemming om vrij verkrijgbare medicatie te geven
        </li>
        <li>Foto&apos;s: om te tonen wat we doen, en voor ons archief</li>
      </ul>
      <p>
        Die gegevens zijn nodig om je kind te laten meedoen en te verzekeren:
        zonder kunnen we je kind niet inschrijven. Door je kind in te schrijven,
        geef je als ouder of wettelijke vertegenwoordiger toestemming voor de
        verwerking van de gegevens van je kind; voor de gezondheidsgegevens
        vragen we die uitdrukkelijk, met de medische fiche. Die gegevens staan
        niet op deze website.
      </p>

      <h3>Chirojeugd Vlaanderen</h3>
      <p>
        Chirojeugd Vlaanderen verwerkt gegevens van leden en ouders voor deze
        doelen:
      </p>
      <table>
        <thead>
          <tr>
            <th scope="col">Doel</th>
            <th scope="col">Rechtsgrond</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>16+: het gratis ledentijdschrift opsturen</td>
            <td>Uitvoering overeenkomst</td>
          </tr>
          <tr>
            <td>Subsidies aanvragen bij de overheid</td>
            <td>Wettelijke verplichting</td>
          </tr>
          <tr>
            <td>Het archief</td>
            <td>Gerechtvaardigd belang</td>
          </tr>
          <tr>
            <td>Zo goed mogelijk zorgen voor de gezondheid van de leden</td>
            <td>Uitvoering overeenkomst</td>
          </tr>
          <tr>
            <td>
              De lokale groepen helpen hun ledenadministratie veilig en correct
              bij te houden
            </td>
            <td>Uitvoering overeenkomst</td>
          </tr>
          <tr>
            <td>De leden verzekeren</td>
            <td>Uitvoering overeenkomst</td>
          </tr>
        </tbody>
      </table>

      <h2>Leiding</h2>
      <p>
        Van de leiding van dit jaar tonen we op de website wat ze zelf invullen
        (zoals naam, foto, afdeling en een telefoonnummer), met hun toestemming,
        zodat ouders weten bij wie hun kind is. Die toestemming kunnen ze altijd
        intrekken; wie geen leiding meer is, verdwijnt van de website.
      </p>

      <h2>Foto&apos;s</h2>
      <p>
        Tijdens activiteiten nemen we foto&apos;s. Een selectie tonen we op deze
        website, op Facebook en Instagram, en in onze albums op Google Photos,
        om te laten zien wat we doen. Daarvoor vragen we je toestemming bij de
        inschrijving. Wil je niet dat je kind herkenbaar op foto&apos;s staat,
        of wil je dat we een foto weghalen? Zeg het aan de leiding of mail naar{" "}
        <a href={`mailto:${email}`}>{email}</a>: dan doen we dat.
      </p>

      <h2>Wie helpt ons daarbij?</h2>
      <p>
        Voor sommige taken werken we met andere partijen. Zij verwerken gegevens
        alleen in onze opdracht:
      </p>
      <ul>
        <li>
          Onze website: Vercel (hosting), Neon (database, in Frankfurt), Clerk
          (inloggen voor leiding, ook via Google, Apple of Facebook) en
          UploadThing (foto&apos;s en documenten).
        </li>
        <li>De ledenadministratie: Twizzit, via Chirojeugd Vlaanderen.</li>
        <li>
          Gegevens voor onze werking bijhouden: Google Drive en Google Forms.
        </li>
        <li>Berichten en uitnodigingen: Hotmail, WhatsApp en Facebook.</li>
        <li>Foto&apos;s delen: Google Photos, Facebook en Instagram.</li>
      </ul>
      <p>
        Een deel van die diensten is van Amerikaanse bedrijven (Vercel, Clerk,
        UploadThing, Google, Meta en Microsoft), dus gegevens kunnen ook in de
        Verenigde Staten verwerkt worden. Dat gebeurt op basis van het
        EU-VS-gegevensprivacykader of standaardcontractbepalingen, zoals de
        privacywet (AVG) vraagt. Ook een lokale overheid kan gegevens opvragen,
        binnen een subsidie- of veiligheidsreglement. We laten nooit gegevens
        verwerken zonder verwerkersovereenkomst die afspreekt hoe ze beveiligd
        worden.
      </p>

      <h2>Hoe lang we gegevens bewaren</h2>
      <p>
        Niet langer dan nodig. Gegevens van leden bewaren we zolang iemand lid
        is, en daarna enkel wat we voor ons archief of de wet moeten houden.
        Profielen van leiding staan op de website zolang ze leiding zijn. Een
        account voor Websitebeheer verwijderen we wanneer het niet meer nodig
        is, of eerder als je dat vraagt.
      </p>

      <h2>Je rechten</h2>
      <p>
        Je kan altijd vragen om je gegevens (of die van je kind) in te kijken,
        te verbeteren, te laten verwijderen of mee te nemen, de verwerking te
        laten beperken of er bezwaar tegen te maken, en je toestemming
        intrekken: mail naar <a href={`mailto:${email}`}>{email}</a>. Vind je
        dat we niet goed met je gegevens omgaan? Laat het ons weten, of dien een
        klacht in bij de Gegevensbeschermingsautoriteit.
      </p>
    </Prose>
  );
}

function PrivacyContact({
  name,
  lines,
  email,
  phone,
}: {
  name: string;
  lines: string[];
  email: string;
  phone: string;
}) {
  return (
    <div>
      <h3 className="font-display text-ink text-xl/tight font-semibold">
        {name}
      </h3>
      {lines.length > 0 && (
        <address className="text-ink-soft mt-3 not-italic">
          {lines.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </address>
      )}
      <ul className="mt-3 space-y-1">
        {email && (
          <li>
            <a
              href={`mailto:${email}`}
              className="text-bordeaux -my-1 inline-flex items-center gap-2 py-1 font-medium hover:underline"
            >
              <Mail className="size-4" aria-hidden="true" />
              {email}
            </a>
          </li>
        )}
        {phone && (
          <li>
            <a
              href={telHref(phone)}
              className="text-bordeaux -my-1 inline-flex items-center gap-2 py-1 font-medium hover:underline"
            >
              <Phone className="size-4" aria-hidden="true" />
              {phone}
            </a>
          </li>
        )}
      </ul>
    </div>
  );
}
