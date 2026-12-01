import "~/styles/globals.css";
import { type Metadata, type Viewport } from "next";
import { Familjen_Grotesk } from "next/font/google";
import localFont from "next/font/local";
import { Providers } from "./providers";
import { SiteHeader } from "~/components/site/site-header";
import { SiteFooter } from "~/components/site/site-footer";
import { env } from "~/env";
import { SITE_URL } from "~/lib/site";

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

const description =
  "Chiro Sint-Jan Houthulst: elke zondag van 14u tot 17u spelen voor jongens en meisjes vanaf 6 jaar.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Chiro Sint-Jan Houthulst",
    template: "%s | Chiro Houthulst",
  },
  description,
  keywords: [
    "Chiro",
    "Houthulst",
    "jeugdbeweging",
    "jeugdvereniging",
    "jeugd",
    "spel",
    "activiteiten",
  ],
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
  openGraph: {
    type: "website",
    locale: "nl_BE",
    url: SITE_URL,
    siteName: "Chiro Houthulst",
    title: "Chiro Houthulst",
    description,
  },
  twitter: {
    card: "summary_large_image",
    title: "Chiro Houthulst",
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

/** Sent in the initial HTML, so the browser paints the right colours at once. */
export const viewport: Viewport = {
  themeColor: "#fcfcfe",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="nl-BE" className={`light ${body.variable} ${heading.variable}`}>
      <body>
        <Providers>
          <a
            href="#inhoud"
            className="bg-bordeaux text-paper sr-only z-[60] rounded-full px-5 py-3 font-semibold focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
          >
            Naar de inhoud
          </a>
          <div className="flex min-h-svh flex-col">
            <SiteHeader />
            <main id="inhoud" className="flex-1">
              {children}
            </main>
            <SiteFooter />
          </div>
        </Providers>
      </body>
    </html>
  );
}
