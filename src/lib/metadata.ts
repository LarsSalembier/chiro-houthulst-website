import type { Metadata } from "next";

const SITE_NAME = "Chiro Houthulst";

/** What every shared link (WhatsApp, Facebook…) carries, page or not. */
export const OPEN_GRAPH_BASE = {
  type: "website",
  locale: "nl_BE",
  siteName: SITE_NAME,
} as const;

/**
 * A page's title, description and canonical URL, for search engines and for
 * shared links. Next.js replaces the layout's openGraph rather than merging
 * it, so the shared part comes along here; the image is opengraph-image.tsx.
 */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  /** The page's own address ("/kalender"), without filters or views. */
  path: string;
}): Metadata {
  const shared = `${title} | ${SITE_NAME}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { ...OPEN_GRAPH_BASE, title: shared, description, url: path },
    twitter: { card: "summary_large_image", title: shared, description },
  };
}
