import "server-only";
import { rethrowIfUnavailable } from "~/server/db/errors";

import { asc, desc, eq } from "drizzle-orm";
import { cache } from "react";
import { cachedContent } from "~/server/cache";
import { db } from "~/server/db/db";
import { locations, siteSettings } from "~/server/db/schema";
import {
  defaultSiteSettings,
  mergeSettings,
  type HomeAddress,
  type SiteSettings,
} from "./schema";

export const SITE_SETTINGS_KEY = "site";

/**
 * The Chiro's details and the Chiroheem's address. Falls back to the
 * defaults when the database is unreachable, so the site keeps rendering.
 */
const loadSettings = cachedContent("settings", async () => {
  const [[row], [home]] = await Promise.all([
    db
      .select({ value: siteSettings.value })
      .from(siteSettings)
      .where(eq(siteSettings.key, SITE_SETTINGS_KEY))
      .limit(1),
    db
      .select()
      .from(locations)
      .where(eq(locations.isHome, true))
      .orderBy(desc(locations.updatedAt), asc(locations.id))
      .limit(1),
  ]);
  return { row: row ?? null, home: home ?? null };
});

export const getSiteSettings = cache(
  async (): Promise<SiteSettings & { home: HomeAddress | null }> => {
    try {
      const { row, home } = await loadSettings();
      return {
        ...mergeSettings(row?.value),
        home: home
          ? {
              name: home.name,
              street: home.street ?? "",
              postalCode: home.postalCode ?? "",
              city: home.city ?? "",
              directions: home.directions,
              mapsUrl: home.mapsUrl,
            }
          : null,
      };
    } catch (error) {
      // Unreachable: fail, so the last good page keeps serving instead of
      // a site that looks empty. Anything else: the defaults.
      rethrowIfUnavailable(error, "site settings");
      return { ...defaultSiteSettings, home: null };
    }
  },
);

/**
 * For the frame around every page (brand colour, header, footer): the
 * settings, or the defaults when the database is down, so the page in it
 * can still say what's wrong.
 */
export async function getFrameSettings(): Promise<
  SiteSettings & { home: HomeAddress | null }
> {
  try {
    return await getSiteSettings();
  } catch (error) {
    console.error("Site settings unavailable for the page frame:", error);
    return { ...defaultSiteSettings, home: null };
  }
}
