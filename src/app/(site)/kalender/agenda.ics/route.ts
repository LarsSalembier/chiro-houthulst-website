import { toIcs } from "~/features/calendar/ics";
import { getFeedOccurrences } from "~/features/calendar/queries";
import { SITE_URL } from "~/lib/site";

/**
 * Subscribable feed with the whole calendar. Old per-afdeling links
 * (?afdeling=, ?groep=) still work and get the whole calendar too.
 */
export async function GET() {
  const occurrences = await getFeedOccurrences(12);

  return new Response(
    toIcs(occurrences, { name: "Chiro Houthulst", siteUrl: SITE_URL }),
    {
      headers: {
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": 'inline; filename="chiro-houthulst.ics"',
        // Calendar apps poll this; the CDN answers most of them.
        "Cache-Control":
          "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
      },
    },
  );
}
