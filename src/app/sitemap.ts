import { type MetadataRoute } from "next";
import { groupSlug, runningGroups } from "~/features/age-groups/chiro";
import { getAgeGroups, getPublishedEvents } from "~/features/calendar/queries";
import { eventSlug } from "~/features/calendar/occurrences";
import { addMonths, brusselsDay, today } from "~/features/calendar/time";
import { getActiveTents, tentSlug } from "~/features/tents/queries";
import { SITE_URL } from "~/lib/site";
import { rethrowIfUnavailable } from "~/server/db/errors";

const PAGES = [
  "",
  "/kalender",
  "/afdelingen",
  "/tentverhuur",
  "/verzekeringen",
  "/privacyverklaring",
  "/cookie-policy",
];

/** Re-made hourly, like the pages it lists. */
export const revalidate = 3600;

/**
 * Every page search engines may show: the fixed ones, each afdeling, the
 * activities of the last two months and ahead (a series once, not every
 * date), and each tent.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = PAGES.map((path) => ({
    url: `${SITE_URL}${path}`,
  }));
  const add = (path: string, updatedAt?: Date | null) =>
    entries.push({
      url: `${SITE_URL}${path}`,
      // When it last changed, so search engines know what to look at again.
      ...(updatedAt && { lastModified: updatedAt }),
    });
  try {
    const [groups, events, tents] = await Promise.all([
      getAgeGroups(),
      getPublishedEvents(),
      getActiveTents(),
    ]);
    const since = addMonths(today(), -2);
    for (const g of runningGroups(groups)) {
      add(`/afdelingen/${groupSlug(g)}`, g.updatedAt);
    }
    for (const e of events) {
      if (e.recurrence || brusselsDay(e.endDate ?? e.startDate) >= since) {
        add(`/kalender/${eventSlug(e)}`, e.updatedAt);
      }
    }
    for (const t of tents) add(`/tentverhuur/${tentSlug(t)}`, t.updatedAt);
  } catch (error) {
    // Database down: fail, so the last good sitemap keeps serving.
    rethrowIfUnavailable(error, "the pages for the sitemap");
  }
  const seen = new Set<string>();
  return entries.filter((e) => !seen.has(e.url) && Boolean(seen.add(e.url)));
}
