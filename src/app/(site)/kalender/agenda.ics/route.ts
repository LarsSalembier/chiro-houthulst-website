import { toIcs } from "~/features/calendar/ics";
import { findGroup } from "~/features/age-groups/chiro";
import { forGroup } from "~/features/calendar/occurrences";
import { getAgeGroups, getAgenda } from "~/features/calendar/queries";
import { SITE_URL } from "~/lib/site";

/** Subscribable feed: /kalender/agenda.ics, or ?afdeling=<id> for one afdeling (?groep= still works). */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const groupParam = params.get("afdeling") ?? params.get("groep");
  const groups = await getAgeGroups();
  const group = findGroup(
    groups.filter((g) => g.active),
    groupParam,
  );
  const occurrences = (await getAgenda({ months: 12, group })).map((o) =>
    group ? forGroup(o, group, groups) : o,
  );

  return new Response(
    toIcs(occurrences, {
      name: group ? `Chiro Houthulst: ${group.name}` : "Chiro Houthulst",
      siteUrl: SITE_URL,
    }),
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
