import { type Metadata } from "next";
import { Download } from "lucide-react";
import { ButtonLink } from "~/components/site/button-link";
import { Container } from "~/components/site/container";
import { site } from "~/content/site";

export const metadata: Metadata = {
  title: "Verzekering",
  description:
    "Leden en leiding van Chiro Sint-Jan Houthulst zijn verzekerd tijdens elke activiteit en onderweg. Zo ben je verzekerd en dit doe je bij een ongeval.",
};

const whenInsured = [
  "Tijdens elke Chiro-activiteit: op zondag, maar ook op weekend en op kamp.",
  "Onderweg naar de Chiro en terug naar huis.",
  "In het buitenland, als we met de Chiro over de grens gaan.",
  "Dat geldt voor leden, leiding en (tijdelijke) vrijwilligers.",
];

const steps = [
  "Download het geneeskundig getuigschrift en print het af.",
  "Laat het getuigschrift invullen door de dokter.",
  `Geef het af aan de leiding of mail een scan naar ${site.email}. Vermeld de naam van je kind en wat er gebeurd is.`,
];

const links = [
  {
    label: "Alles over de Chiroverzekering",
    href: "https://chiro.be/verzekeringen",
  },
  {
    label: "Weet je het? Verzekeringen",
    href: "https://chiro.be/weet-je-het-verzekeringen",
  },
  {
    label: "Veelgestelde vragen over de verzekering",
    href: "https://chiro.be/faq-verzekeringen",
  },
];

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-display text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
      {children}
    </h2>
  );
}

export default function Verzekeringen() {
  return (
    <>
      <Container className="pt-10 pb-16 sm:pt-16">
        <div className="max-w-3xl">
          <h1 className="font-display text-5xl leading-none font-bold tracking-tight sm:text-6xl">
            Verzekering
          </h1>
          <p className="text-ink-soft mt-6 text-lg leading-relaxed sm:text-xl">
            Wie ingeschreven is in de Chiro, is verzekerd via Chirojeugd
            Vlaanderen.
          </p>
        </div>
      </Container>

      <Container className="pb-20">
        <div className="grid gap-16 lg:grid-cols-2 lg:gap-20">
          <section aria-labelledby="wanneer">
            <SectionHeading>
              <span id="wanneer">Wanneer ben je verzekerd?</span>
            </SectionHeading>
            <ul className="text-ink-soft marker:text-bordeaux mt-6 list-disc space-y-3 pl-5 text-lg leading-relaxed">
              {whenInsured.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="ongeval">
            <SectionHeading>
              <span id="ongeval">Wat doe je bij een ongeval?</span>
            </SectionHeading>
            <ol className="text-ink-soft marker:text-bordeaux mt-6 list-decimal space-y-3 pl-5 text-lg leading-relaxed marker:font-semibold">
              {steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <div className="mt-8">
              <ButtonLink href={site.medicalCertificateUrl}>
                <Download className="size-5" aria-hidden="true" />
                Getuigschrift downloaden
              </ButtonLink>
            </div>
          </section>
        </div>
      </Container>

      <section aria-labelledby="dekking" className="bg-paper-deep py-20">
        <Container>
          <SectionHeading>
            <span id="dekking">Wat dekt de verzekering?</span>
          </SectionHeading>
          <div className="mt-10 grid gap-x-20 gap-y-10 lg:grid-cols-2">
            <div className="space-y-8">
              <div>
                <h3 className="font-display text-xl leading-tight font-semibold">
                  Medische kosten na een ongeval
                </h3>
                <p className="text-ink-soft mt-2.5 text-lg leading-relaxed">
                  Kosten door een ongeval tijdens de Chiro of onderweg worden
                  terugbetaald, voor zover het ziekenfonds ze niet terugbetaalt.
                </p>
              </div>
              <div>
                <h3 className="font-display text-xl leading-tight font-semibold">
                  Schade aan anderen
                </h3>
                <p className="text-ink-soft mt-2.5 text-lg leading-relaxed">
                  Breekt je kind tijdens de Chiro bijvoorbeeld een ruit, dan
                  loopt dat via je eigen familiale verzekering. Heb je er geen,
                  dan komt de Chiroverzekering tussen. Net zoals bij een
                  familiale betaal je dan zelf een franchise van €307,17.
                </p>
              </div>
            </div>
            <div>
              <h3 className="font-display text-xl leading-tight font-semibold">
                Wat niet verzekerd is
              </h3>
              <p className="text-ink-soft mt-2.5 text-lg leading-relaxed">
                Persoonlijke spullen zoals een fiets, gsm of kledij, en schade
                aan auto&apos;s of andere voertuigen vallen niet onder de
                Chiroverzekering. Heeft iemand anders de schade aantoonbaar
                veroorzaakt, dan kan je die verhalen op de familiale verzekering
                van die persoon. Heeft die er geen, dan komt de Chiroverzekering
                wel tussen.
              </p>
            </div>
          </div>
        </Container>
      </section>

      <Container className="py-20">
        <section aria-labelledby="meer" className="max-w-3xl">
          <SectionHeading>
            <span id="meer">Meer weten?</span>
          </SectionHeading>
          <p className="text-ink-soft mt-6 text-lg leading-relaxed">
            Chirojeugd Vlaanderen legt alles uit op hun website. Met andere
            vragen kan je de leiding aanspreken of mailen naar{" "}
            <a
              href={`mailto:${site.email}`}
              className="text-bordeaux font-medium hover:underline"
            >
              {site.email}
            </a>
            .
          </p>
          <ul className="mt-4 space-y-1 text-lg">
            {links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-bordeaux decoration-bordeaux/40 hover:decoration-bordeaux inline-block py-2 font-medium underline underline-offset-4"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </Container>
    </>
  );
}
