import "~/styles/globals.css";
import { type Metadata, type Viewport } from "next";
import { Familjen_Grotesk } from "next/font/google";
import localFont from "next/font/local";
import { Providers } from "./providers";
import { ConnectionNotice } from "~/components/site/connection-notice";
import { ServiceWorker } from "~/components/site/service-worker";
import { DeployRecovery } from "~/components/site/deploy-recovery";
import { env } from "~/env";
import { brandStyle } from "~/features/settings/brand";
import { getFrameSettings } from "~/features/settings/queries";
import { SITE_URL } from "~/lib/site";
import { OPEN_GRAPH_BASE } from "~/lib/metadata";
import { formatSundayHours } from "~/content/site";
import { getMinimumAge, getSundayHours } from "~/features/calendar/queries";

/** Body text: Familjen Grotesk (SIL OFL). */
const body = Familjen_Grotesk({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

/** Headings: Apfel Grotezk by Collletttivo (SIL OFL), via Fontsource. */
const heading = localFont({
  src: [
    {
      path: "../../node_modules/@fontsource/apfel-grotezk/files/apfel-grotezk-latin-400-normal.woff2",
      weight: "400",
    },
    {
      path: "../../node_modules/@fontsource/apfel-grotezk/files/apfel-grotezk-latin-700-normal.woff2",
      weight: "700",
    },
  ],
  variable: "--font-heading",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const [hours, minimumAge] = await Promise.all([
    getSundayHours(),
    getMinimumAge(),
  ]);
  const description = `Chiro Sint-Jan Houthulst: elke zondag ${formatSundayHours(hours)} spelen voor jongens en meisjes${minimumAge ? ` vanaf ${minimumAge} jaar` : ""}.`;
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: "Chiro Sint-Jan Houthulst",
      template: "%s | Chiro Houthulst",
    },
    description,
    authors: [
      { name: "Chiro Houthulst", url: SITE_URL },
      { name: "Lars Salembier", url: "https://github.com/larssalembier" },
    ],
    creator: "Chiro Houthulst",
    publisher: "Chiro Houthulst",
    formatDetection: {
      email: true,
      address: true,
      telephone: true,
    },
    alternates: { canonical: "/" },
    openGraph: {
      ...OPEN_GRAPH_BASE,
      url: "/",
      title: "Chiro Sint-Jan Houthulst",
      description,
    },
    twitter: {
      card: "summary_large_image",
      title: "Chiro Sint-Jan Houthulst",
      description,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    ...(env.GOOGLE_SITE_VERIFICATION
      ? { verification: { google: env.GOOGLE_SITE_VERIFICATION } }
      : {}),
  };
}

/** Sent in the initial HTML, so the browser paints the right colours at once. */
export const viewport: Viewport = {
  themeColor: "#fcfcfe",
  colorScheme: "light",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { brandColor } = await getFrameSettings();
  return (
    <html
      lang="nl-BE"
      className={`light ${body.variable} ${heading.variable}`}
      // Smooth scrolling for anchors only, not when Next.js changes page.
      data-scroll-behavior="smooth"
    >
      <head>
        {/* The theme colour from Websitebeheer → Algemeen. */}
        <style>{brandStyle(brandColor)}</style>
      </head>
      <body>
        <Providers>
          <a
            href="#inhoud"
            className="bg-bordeaux text-paper sr-only z-[60] rounded-full px-5 py-3 font-semibold focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
          >
            Naar de inhoud
          </a>
          {children}
          <ConnectionNotice />
          <ServiceWorker />
          <DeployRecovery />
        </Providers>
      </body>
    </html>
  );
}
