import { type MetadataRoute } from "next";
import { SITE_URL } from "~/lib/site";

/**
 * Bots may read the pages, not every filter and view of them: query strings
 * (?afdeling, ?weergave…) and the calendar feeds are for people and their
 * calendar apps. Beheer and sign-in are private.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/beheer",
        "/sign-in",
        "/sign-up",
        "/unauthorized",
        "/api",
        "/*?",
        "/*.ics",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
