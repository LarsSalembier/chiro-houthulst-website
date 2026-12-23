import "server-only";

import { revalidatePath, unstable_cache, updateTag } from "next/cache";

/**
 * Everything visitors read (events, afdelingen, settings, gallery, people,
 * rentals) is cached until someone changes something in Websitebeheer. So a
 * visitor, a bot or a calendar app polling the feed costs no database query:
 * only the first request after a change does. Keeps the database (and its
 * bill) asleep.
 *
 * The cache lives across requests and instances (Vercel's data cache). The
 * deployment id is part of the key, so a new deployment, which may read
 * data differently, starts fresh.
 */
export const CONTENT_TAG = "content";

const DEPLOYMENT =
  process.env.VERCEL_DEPLOYMENT_ID ??
  process.env.VERCEL_GIT_COMMIT_SHA ??
  "local";

/** JSON loses Dates; mark them so they come back as Dates. */
const encode = (value: unknown) =>
  JSON.stringify(value, function (this: Record<string, unknown>, key, v) {
    const raw = this[key];
    return raw instanceof Date ? { $date: raw.toISOString() } : (v as unknown);
  });
const decode = <T>(text: string) =>
  JSON.parse(text, (_key, v: unknown) =>
    v !== null &&
    typeof v === "object" &&
    "$date" in v &&
    Object.keys(v).length === 1
      ? new Date((v as { $date: string }).$date)
      : v,
  ) as T;

/**
 * Wraps a database read in the content cache. Failures aren't cached, so a
 * hiccup doesn't stick; the caller decides on a fallback.
 */
export function cachedContent<Args extends (string | number | boolean)[], R>(
  key: string,
  load: (...args: Args) => Promise<R>,
) {
  // Locally, `pnpm db:seed` and database tools change data behind Next's
  // back: always read fresh there.
  if (process.env.NODE_ENV === "development") return load;
  const cached = unstable_cache(
    async (...args: Args) => encode(await load(...args)),
    [key, DEPLOYMENT],
    { tags: [CONTENT_TAG] },
  );
  return async (...args: Args) => decode<R>(await cached(...args));
}

/**
 * After a change in Websitebeheer: drop the cached content (the next request
 * reads fresh, the editor sees their change at once) and re-render pages.
 */
export function refreshSite() {
  updateTag(CONTENT_TAG);
  revalidatePath("/", "layout");
}
