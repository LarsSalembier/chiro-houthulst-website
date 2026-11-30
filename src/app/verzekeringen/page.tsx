import { type Metadata } from "next";
import { Download, Mail } from "lucide-react";
import { Prose } from "~/components/site/prose";
import { site } from "~/content/site";

export const metadata: Metadata = {
  title: "Verzekering",
  description:
    "Hoe leden en leiding van Chiro Sint-Jan Houthulst verzekerd zijn, en wat je doet bij een ongeval.",
};

export default function Verzekeringen() {
  return (
    <Prose>
      <h1>Verzekering</h1>

      <p className="lead">
        Wie ingeschreven is, is verzekerd via Chirojeugd Vlaanderen: tijdens
        elke Chiro-activiteit en op weg ernaartoe of naar huis. Dat geldt ook
        voor weekends, kampen en activiteiten in het buitenland.
      </p>

      <h2>Een ongeval: wat nu?</h2>
      <ol>
        <li>
          Download het{" "}
          <a
            href={site.medicalCertificateUrl}
            className="inline-flex items-center gap-1"
          >
            geneeskundig getuigschrift
            <Download className="size-4" aria-hidden="true" />
          </a>{" "}
          en print het af.
        </li>
        <li>Laat het invullen door de dokter.</li>
        <li>
          Geef het af aan de leiding, of mail een scan naar{" "}
          <a
            href={`mailto:${site.email}`}
            className="inline-flex items-center gap-1"
          >
            {site.email}
            <Mail className="size-4" aria-hidden="true" />
          </a>
          . Vermeld de naam van je kind en wat er gebeurd is.
        </li>
      </ol>

      <h2>Wat is verzekerd?</h2>
      <h3>Medische kosten na een ongeval</h3>
      <p>
        De verzekering betaalt de medische kosten terug die het ziekenfonds niet
        terugbetaalt.
      </p>
      <h3>Schade aan anderen</h3>
      <p>
        Breekt je kind tijdens de Chiro bijvoorbeeld een ruit, dan loopt dat via
        je eigen familiale verzekering. Heb je er geen, dan komt de verzekering
        van Chirojeugd Vlaanderen tussen. Net zoals bij een familiale betaal je
        dan zelf een franchise van €307,17.
      </p>

      <h2>Wat is niet verzekerd?</h2>
      <p>
        Persoonlijke spullen zoals een fiets, gsm of kledij, en schade aan
        auto&apos;s of andere voertuigen. Heeft iemand anders de schade
        aantoonbaar veroorzaakt, dan kan je die verhalen op de familiale
        verzekering van die persoon. Heeft die er geen, dan komt de
        Chiroverzekering tussen.
      </p>

      <h2>Meer weten?</h2>
      <p>Chirojeugd Vlaanderen legt alles uit op hun website:</p>
      <ul>
        {[
          {
            label: "Alles over de Chiroverzekering",
            href: "https://chiro.be/verzekeringen",
          },
          {
            label: "Weet je het? Verzekeringen",
            href: "https://chiro.be/weet-je-het-verzekeringen",
          },
          {
            label: "Veelgestelde vragen",
            href: "https://chiro.be/faq-verzekeringen",
          },
        ].map((link) => (
          <li key={link.href}>
            <a href={link.href} target="_blank" rel="noopener noreferrer">
              {link.label}
            </a>
          </li>
        ))}
      </ul>
      <p>
        Nog vragen? Spreek de leiding aan of mail naar{" "}
        <a href={`mailto:${site.email}`}>{site.email}</a>.
      </p>
    </Prose>
  );
}
