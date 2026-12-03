import { Download } from "lucide-react";
import { ButtonLink } from "~/components/site/button-link";
import { ExternalLink } from "~/components/site/external-link";
import { Container } from "~/components/site/container";
import { EditBlocks, EditLinks, EditText } from "~/components/edit/editable";
import { getSiteSettings } from "~/features/settings/queries";
import { EditCertificate } from "./edit-certificate";

/** One item per line; empty lines skipped. */
const lines = (text: string) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-display text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
      {children}
    </h2>
  );
}

/**
 * The Verzekering page. The public route renders it as is; Websitebeheer
 * renders it inside the page editor, where every text is editable.
 */
export async function InsurancePage({
  editing = false,
}: { editing?: boolean } = {}) {
  const settings = await getSiteSettings();
  const { email, medicalCertificateUrl } = settings;
  const withEmail = (text: string) => text.replaceAll("{email}", email);
  return (
    <>
      <Container className="pt-10 pb-16 sm:pt-16">
        <div className="max-w-3xl">
          <h1 className="font-display text-5xl leading-none font-bold tracking-tight sm:text-6xl">
            Verzekering
          </h1>
          {settings.insuranceIntro && (
            <p className="text-ink-soft mt-6 text-lg leading-relaxed sm:text-xl">
              <EditText field="insuranceIntro" label="Inleiding" multiline>
                {withEmail(settings.insuranceIntro)}
              </EditText>
            </p>
          )}
        </div>
      </Container>

      <Container className="pb-20">
        <div className="grid gap-16 lg:grid-cols-2 lg:gap-20">
          <section aria-labelledby="wanneer">
            <SectionHeading>
              <span id="wanneer">Wanneer ben je verzekerd?</span>
            </SectionHeading>
            <div className="text-ink-soft mt-6 text-lg leading-relaxed">
              <EditText
                field="insuranceWhen"
                label="Wanneer ben je verzekerd"
                multiline
                hint="Eén punt per regel"
              >
                <ul className="marker:text-bordeaux list-disc space-y-3 pl-5">
                  {lines(withEmail(settings.insuranceWhen)).map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </EditText>
            </div>
          </section>

          <section aria-labelledby="ongeval">
            <SectionHeading>
              <span id="ongeval">Wat doe je bij een ongeval?</span>
            </SectionHeading>
            <div className="text-ink-soft mt-6 text-lg leading-relaxed">
              <EditText
                field="insuranceSteps"
                label="Stappen bij een ongeval"
                multiline
                hint="Eén stap per regel; {email} wordt het e-mailadres"
              >
                <ol className="marker:text-bordeaux list-decimal space-y-3 pl-5 marker:font-semibold">
                  {lines(withEmail(settings.insuranceSteps)).map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </EditText>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              {medicalCertificateUrl && (
                <ButtonLink href={medicalCertificateUrl}>
                  <Download className="size-5" aria-hidden="true" />
                  Getuigschrift downloaden
                </ButtonLink>
              )}
              <EditCertificate />
            </div>
          </section>
        </div>
      </Container>

      {(settings.insuranceCoverage.length > 0 || editing) && (
        <section aria-labelledby="dekking" className="bg-paper-deep py-20">
          <Container>
            <SectionHeading>
              <span id="dekking">Wat dekt de verzekering?</span>
            </SectionHeading>
            <div className="mt-10">
              <EditBlocks
                field="insuranceCoverage"
                label="Wat dekt de verzekering"
              >
                <div className="grid gap-x-20 gap-y-10 lg:grid-cols-2">
                  {settings.insuranceCoverage.map((item) => (
                    <div key={item.title}>
                      <h3 className="font-display text-xl leading-tight font-semibold">
                        {item.title}
                      </h3>
                      <p className="text-ink-soft mt-2.5 text-lg leading-relaxed">
                        {withEmail(item.body)}
                      </p>
                    </div>
                  ))}
                </div>
              </EditBlocks>
            </div>
          </Container>
        </section>
      )}

      <Container className="py-20">
        <section aria-labelledby="meer" className="max-w-3xl">
          <SectionHeading>
            <span id="meer">Meer weten?</span>
          </SectionHeading>
          <p className="text-ink-soft mt-6 text-lg leading-relaxed">
            Chirojeugd Vlaanderen legt alles uit op hun website. Met andere
            vragen kan je de leiding aanspreken of mailen naar{" "}
            <a
              href={`mailto:${email}`}
              className="text-bordeaux font-medium hover:underline"
            >
              {email}
            </a>
            .
          </p>
          <EditLinks field="insuranceLinks">
            <ul className="mt-4 space-y-1 text-lg">
              {settings.insuranceLinks.map((link) => (
                <li key={link.url}>
                  <ExternalLink href={link.url} className="inline-block py-2">
                    {link.label}
                  </ExternalLink>
                </li>
              ))}
            </ul>
          </EditLinks>
        </section>
      </Container>
    </>
  );
}
