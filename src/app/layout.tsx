import "~/styles/globals.css";
import { type Metadata } from "next";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import { Providers } from "./providers";
import { SiteHeader } from "~/components/site/site-header";
import { SiteFooter } from "~/components/site/site-footer";
import { photos } from "~/content/site";
import { env } from "~/env";
import { SITE_URL } from "~/lib/site";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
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
    images: [
      {
        url: photos.leiding.src,
        width: photos.leiding.width,
        height: photos.leiding.height,
        alt: photos.leiding.alt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Chiro Houthulst",
    description,
    images: [photos.leiding.src],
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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="nl-BE"
      className={`light ${inter.variable} ${bricolage.variable}`}
    >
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
