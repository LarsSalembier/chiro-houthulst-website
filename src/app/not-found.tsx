import { ButtonLink } from "~/components/site/button-link";
import { Container } from "~/components/site/container";
import { SiteFooter } from "~/components/site/site-footer";
import { SiteHeader } from "~/components/site/site-header";
import { StatusPage } from "~/components/site/status-page";

/** Unknown URLs render outside the (site) layout, so this brings its own. */
export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <main id="inhoud" className="flex-1">
        <Container>
          <StatusPage
            lead="Deze pagina is"
            highlight="zoek"
            actions={
              <>
                <ButtonLink href="/">Naar de homepage</ButtonLink>
                <ButtonLink href="/kalender" variant="secondary">
                  Naar de kalender
                </ButtonLink>
              </>
            }
          >
            <p>
              Misschien is ze verhuisd, of is de activiteit voorbij en
              verwijderd. Op de homepage en in de kalender vind je alles terug.
            </p>
          </StatusPage>
        </Container>
      </main>
      <SiteFooter />
    </div>
  );
}
