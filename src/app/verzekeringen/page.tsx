import { type Metadata } from "next";
import {
  ArrowUpRight,
  Bike,
  CalendarDays,
  Check,
  Download,
  Globe,
  Users,
  X,
} from "lucide-react";
import { ButtonLink } from "~/components/site/button-link";
import { Container } from "~/components/site/container";
import { site } from "~/content/site";

export const metadata: Metadata = {
  title: "Verzekering",
  description:
    "Leden en leiding van Chiro Sint-Jan Houthulst zijn verzekerd tijdens elke activiteit en onderweg. Zo ben je verzekerd en dit doe je bij een ongeval.",
};

const whenInsured = [
  {
    icon: CalendarDays,
    title: "Tijdens elke activiteit",
    body: "Op zondag, maar ook op weekend, op kamp en op andere activiteiten.",
  },
  {
    icon: Bike,
    title: "Onderweg",
    body: "Op weg naar de Chiro en terug naar huis ben je ook verzekerd.",
  },
  {
    icon: Globe,
    title: "In het buitenland",
    body: "Gaan we over de grens, dan blijf je gewoon verzekerd.",
  },
  {
    icon: Users,
    title: "Leden, leiding en helpers",
    body: "Ook leiding en (tijdelijke) vrijwilligers zijn verzekerd.",
  },
];

const steps = [
  {
    title: "Download het getuigschrift",
    body: "En print het af.",
  },
  {
    title: "Laat het invullen",
    body: "Door de dokter.",
  },
  {
    title: "Bezorg het aan ons",
    body: `Geef het aan de leiding of mail een scan naar ${site.email}. Vermeld de naam van je kind en wat er gebeurd is.`,
  },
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
    label: "Veelgestelde vragen",
    href: "https://chiro.be/faq-verzekeringen",
  },
];

export default function Verzekeringen() {
  return (
    <>
      <section>
        <Container className="pt-10 pb-14 sm:pt-16">
          <h1 className="font-display text-5xl leading-none font-extrabold tracking-tight sm:text-6xl">
            Verzekering
          </h1>
          <p className="text-ink-soft mt-6 max-w-2xl text-lg leading-relaxed sm:text-xl">
            Wie ingeschreven is in de Chiro, is verzekerd via Chirojeugd
            Vlaanderen.
          </p>
        </Container>
      </section>

      <section aria-labelledby="wanneer">
        <Container className="pb-20">
          <h2
            id="wanneer"
            className="font-display mb-8 text-3xl font-bold tracking-tight sm:text-4xl"
          >
            Wanneer ben je verzekerd?
          </h2>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {whenInsured.map(({ icon: Icon, title, body }) => (
              <li
                key={title}
                className="border-ink/10 rounded-3xl border bg-white/70 px-6 py-5"
              >
                <span className="bg-bordeaux-soft text-bordeaux grid size-12 place-items-center rounded-2xl">
                  <Icon className="size-6" aria-hidden="true" />
                </span>
                <h3 className="font-display mt-5 text-xl leading-tight font-semibold">
                  {title}
                </h3>
                <p className="text-ink-soft mt-2 leading-relaxed">{body}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section
        aria-labelledby="ongeval"
        className="bg-bordeaux text-bordeaux-soft py-20 sm:py-24"
      >
        <Container>
          <h2
            id="ongeval"
            className="font-display text-3xl font-bold tracking-tight sm:text-4xl"
          >
            Een ongeval? Zo ga je te werk
          </h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {steps.map((step, index) => (
              <li key={step.title} className="flex items-baseline gap-4">
                <span className="bg-paper text-bordeaux font-display grid size-11 shrink-0 place-items-center rounded-full text-xl font-bold">
                  {index + 1}
                </span>
                <div>
                  <h3 className="font-display text-xl leading-tight font-semibold">
                    {step.title}
                  </h3>
                  <p className="text-bordeaux-soft/85 mt-1.5 leading-relaxed">
                    {step.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-10">
            <ButtonLink href={site.medicalCertificateUrl} variant="light">
              <Download className="size-5" aria-hidden="true" />
              Getuigschrift downloaden
            </ButtonLink>
          </div>
        </Container>
      </section>

      <section aria-label="Wat is wel en niet verzekerd" className="py-20">
        <Container className="grid gap-6 lg:grid-cols-2">
          <div className="border-ink/10 rounded-3xl border bg-white/70 px-7 py-6 sm:px-9 sm:py-8">
            <h2 className="font-display flex items-center gap-3 text-2xl leading-tight font-bold sm:text-3xl">
              <span className="grid size-9 place-items-center rounded-full bg-emerald-100 text-emerald-800">
                <Check className="size-5" aria-hidden="true" />
              </span>
              Wel verzekerd
            </h2>
            <h3 className="font-display mt-7 text-lg leading-tight font-semibold">
              Medische kosten na een ongeval
            </h3>
            <p className="text-ink-soft mt-2 leading-relaxed">
              Kosten door een ongeval tijdens de Chiro of onderweg worden
              terugbetaald, voor zover het ziekenfonds ze niet terugbetaalt.
            </p>
            <h3 className="font-display mt-6 text-lg leading-tight font-semibold">
              Schade aan anderen
            </h3>
            <p className="text-ink-soft mt-2 leading-relaxed">
              Breekt je kind tijdens de Chiro bijvoorbeeld een ruit, dan loopt
              dat via je eigen familiale verzekering. Heb je er geen, dan komt
              de Chiroverzekering tussen. Net zoals bij een familiale betaal je
              dan zelf een franchise van €307,17.
            </p>
          </div>

          <div className="border-ink/10 rounded-3xl border bg-white/70 px-7 py-6 sm:px-9 sm:py-8">
            <h2 className="font-display flex items-center gap-3 text-2xl leading-tight font-bold sm:text-3xl">
              <span className="bg-bordeaux-soft text-bordeaux grid size-9 place-items-center rounded-full">
                <X className="size-5" aria-hidden="true" />
              </span>
              Niet verzekerd
            </h2>
            <h3 className="font-display mt-7 text-lg leading-tight font-semibold">
              Spullen en voertuigen
            </h3>
            <p className="text-ink-soft mt-2 leading-relaxed">
              Persoonlijke spullen zoals een fiets, gsm of kledij, en schade aan
              auto&apos;s of andere voertuigen, vallen niet onder de
              Chiroverzekering.
            </p>
            <h3 className="font-display mt-6 text-lg leading-tight font-semibold">
              Tenzij iemand anders in fout is
            </h3>
            <p className="text-ink-soft mt-2 leading-relaxed">
              Heeft iemand de schade aantoonbaar veroorzaakt, dan kan je die
              verhalen op de familiale verzekering van die persoon. Heeft die er
              geen, dan komt de Chiroverzekering tussen.
            </p>
          </div>
        </Container>
      </section>

      <section aria-labelledby="meer" className="pb-24">
        <Container>
          <div className="bg-paper-deep rounded-[2rem] px-8 py-7 sm:px-12 sm:py-10">
            <h2
              id="meer"
              className="font-display text-3xl font-bold tracking-tight"
            >
              Meer weten?
            </h2>
            <p className="text-ink-soft mt-3 text-lg">
              Chirojeugd Vlaanderen legt alles uit op hun website. Nog vragen?
              Spreek de leiding aan of mail naar{" "}
              <a
                href={`mailto:${site.email}`}
                className="text-bordeaux font-medium hover:underline"
              >
                {site.email}
              </a>
              .
            </p>
            <ul className="mt-6 flex flex-wrap gap-3">
              {links.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="press group border-ink/15 hover:border-ink/40 inline-flex min-h-12 items-center gap-1.5 rounded-full border bg-white/70 px-5 font-semibold"
                  >
                    {link.label}
                    <ArrowUpRight
                      className="size-4 transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>
    </>
  );
}
