import { type Metadata } from "next";
import { Prose } from "~/components/site/prose";
import { site } from "~/content/site";

export const metadata: Metadata = {
  title: "Cookiebeleid",
  description: "Welke cookies de website van Chiro Houthulst gebruikt.",
};

export default function CookiePolicy() {
  return (
    <Prose>
      <h1>Cookiebeleid</h1>
      <p>Laatst bijgewerkt op 30 november 2026</p>

      <p className="lead">
        Onze website volgt je niet. We gebruiken geen analytische cookies,
        advertentiecookies of andere trackers.
      </p>

      <h2>Wat zijn cookies?</h2>
      <p>
        Cookies zijn kleine tekstbestanden die een website op je computer of gsm
        bewaart.
      </p>

      <h2>Welke cookies gebruiken wij?</h2>
      <p>
        Alleen noodzakelijke cookies, en alleen als je inlogt. De leiding logt
        in via de dienst <a href="https://clerk.com">Clerk</a> om de website bij
        te werken. Daarvoor zet Clerk een paar cookies die je ingelogd houden.
        Ze bevatten geen gegevens om je te volgen en worden niet gedeeld voor
        reclame.
      </p>
      <p>
        Bezoek je de website zonder in te loggen, dan zetten wij geen cookies.
      </p>

      <h2>Links naar andere websites</h2>
      <p>
        Klik je door naar bijvoorbeeld Facebook, Instagram of Google Maps, dan
        gelden de cookieregels van die websites.
      </p>

      <h2>Cookies beheren</h2>
      <p>
        Je kan cookies altijd verwijderen of blokkeren via de instellingen van
        je browser. Blokkeer je de noodzakelijke cookies, dan werkt inloggen
        niet.
      </p>

      <h2>Vragen?</h2>
      <p>
        Mail naar <a href={`mailto:${site.email}`}>{site.email}</a>.
      </p>
    </Prose>
  );
}
