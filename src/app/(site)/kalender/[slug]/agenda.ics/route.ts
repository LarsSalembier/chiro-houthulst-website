import { toIcs } from "~/features/calendar/ics";
import { getOccurrence } from "~/features/calendar/queries";
import { isDay } from "~/features/calendar/time";
import { SITE_URL } from "~/lib/site";

/** One event (or one date of a series, ?datum=) as a file for your calendar. */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const datum = new URL(request.url).searchParams.get("datum");
  const result = await getOccurrence(
    slug,
    datum && isDay(datum) ? datum : undefined,
  );
  if (!result) return new Response("Niet gevonden", { status: 404 });

  return new Response(
    toIcs([result.occurrence], { name: "Chiro Houthulst", siteUrl: SITE_URL }),
    {
      headers: {
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": `attachment; filename="chiro-${result.occurrence.date}.ics"`,
        "Cache-Control": "public, max-age=0, s-maxage=3600",
      },
    },
  );
}
