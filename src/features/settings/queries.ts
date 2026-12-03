import "server-only";

import { asc, desc, eq } from "drizzle-orm";
import { cache } from "react";
import { cachedContent } from "~/server/cache";
import { db } from "~/server/db/db";
import { locations, siteSettings } from "~/server/db/schema";
import {
  defaultHomeAddress,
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
  async (): Promise<SiteSettings & { home: HomeAddress }> => {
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
              mapsUrl:
                home.mapsUrl ??
                `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  [home.street, home.postalCode, home.city]
                    .filter(Boolean)
                    .join(" "),
                )}`,
            }
          : defaultHomeAddress,
      };
    } catch (error) {
      console.error("Loading site settings failed, using defaults:", error);
      return { ...defaultSiteSettings, home: defaultHomeAddress };
    }
  },
);
