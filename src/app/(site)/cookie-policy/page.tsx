import { type Metadata } from "next";
import { Prose } from "~/components/site/prose";
import { getSiteSettings } from "~/features/settings/queries";
import { pageMetadata } from "~/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Cookiebeleid",
  description:
    "Welke cookies en browseropslag de website van Chiro Sint-Jan Houthulst gebruikt.",
  path: "/cookie-policy",
});

export default async function CookiePolicy() {
  const { email } = await getSiteSettings();
  return (
    <Prose>
      <h1>Cookiebeleid</h1>
      <p className="text-base">Laatst bijgewerkt op 23 december 2026</p>

      <p className="lead">
        Als bezoeker krijg je van onze website geen cookies. We houden niet bij
        wie de site bezoekt, gebruiken geen statistieken en tonen geen
        advertenties.
      </p>

      <p>
        Je browser bewaart enkel wat nodig is om de website te laten werken.
        Daar zitten geen persoonsgegevens in.
      </p>

      <h2>Inloggen als leiding</h2>
      <p>
        Alleen wie inlogt om de website bij te werken, krijgt cookies: die van
        Clerk, ons inlogsysteem (zoals __session en __client_uat). Ze houden je
        ingelogd en beveiligen je account, en worden niet gebruikt om je te
        volgen. Ze verdwijnen als je uitlogt of je sessie afloopt. Log je in met
        Google, Apple of Facebook, dan gelden daarvoor ook hun cookieregels.
      </p>

      <h2>Andere websites en apps</h2>
      <p>
        Klik je door naar Facebook, Instagram, Google Maps, Apple Maps, Waze,
        Google Agenda of Outlook, dan gelden de cookieregels van die diensten.
        Volg je onze kalender in je agenda-app, dan haalt die app de kalender
        bij ons op, zonder cookies.
      </p>

      <h2>Zelf wissen</h2>
      <p>
        Je kan cookies en opgeslagen gegevens van elke website wissen in de
        instellingen van je browser. De website blijft daarna gewoon werken.
      </p>

      <h2>Vragen?</h2>
      <p>
        Mail naar <a href={`mailto:${email}`}>{email}</a>.
      </p>
    </Prose>
  );
}
