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
      <main id="inhoud" tabIndex={-1} className="flex-1">
        <Container>
          <StatusPage
            lead="Deze pagina is"
            highlight="onvindbaar"
            actions={<ButtonLink href="/">Naar de homepage</ButtonLink>}
          >
            <p>
              We hebben overal gezocht, zelfs achter het Chiroheem, maar ze is
              nergens te vinden. Misschien zit er een typfout in het adres?
            </p>
          </StatusPage>
        </Container>
      </main>
      <SiteFooter />
    </div>
  );
}
