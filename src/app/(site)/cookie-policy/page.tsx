import { type Metadata } from "next";
import { pageMetadata } from "~/lib/metadata";
import { Prose } from "~/components/site/prose";
import { getSiteSettings } from "~/features/settings/queries";

export const metadata: Metadata = pageMetadata({
  title: "Cookiebeleid",
  description:
    "Welke cookies de website van Chiro Sint-Jan Houthulst gebruikt.",
  path: "/cookie-policy",
});

export default async function CookiePolicy() {
  const { email } = await getSiteSettings();
  return (
    <Prose>
      <h1>Cookiebeleid</h1>
      <p className="text-base">Laatst bijgewerkt op 1 december 2026</p>

      <p className="lead">
        Als bezoeker krijg je van onze website geen cookies. We houden niet bij
        wie de site bezoekt en tonen geen advertenties.
      </p>

      <h2>Wanneer zetten we wel cookies?</h2>
      <p>
        Alleen als je inlogt om de website bij te werken, wat enkel de leiding
        doet. Dan zetten we een paar noodzakelijke cookies die je ingelogd
        houden. Ze worden niet gebruikt om je te volgen.
      </p>

      <h2>Andere websites</h2>
      <p>
        Klik je door naar bijvoorbeeld Facebook, Instagram of Google Maps, dan
        gelden de cookieregels van die websites.
      </p>

      <h2>Vragen?</h2>
      <p>
        Mail naar <a href={`mailto:${email}`}>{email}</a>.
      </p>
    </Prose>
  );
}
