"use server";

import { refreshSite } from "~/server/cache";
import { and, eq, ne } from "drizzle-orm";
import { SITE_SETTINGS_KEY } from "~/features/settings/queries";
import {
  mergeSettings,
  siteSettingsSchema,
  type SiteSettings,
} from "~/features/settings/schema";
import { requireAdminAuth } from "~/lib/auth";
import { db } from "~/server/db/db";
import { locations, siteSettings } from "~/server/db/schema";

/**
 * Saves some of the site settings (one beheer page's worth) on top of the
 * stored ones, so pages don't overwrite each other's fields.
 */
export async function saveSettings(
  patch: Partial<SiteSettings>,
): Promise<{ ok: true } | { ok: false; errors: Record<string, string> }> {
  await requireAdminAuth();
  const [row] = await db
    .select({ value: siteSettings.value })
    .from(siteSettings)
    .where(eq(siteSettings.key, SITE_SETTINGS_KEY))
    .limit(1);
  const parsed = siteSettingsSchema.safeParse({
    ...mergeSettings(row?.value),
    ...patch,
  });
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      errors[issue.path.join(".")] ??= issue.message;
    }
    return { ok: false, errors };
  }
  await db
    .insert(siteSettings)
    .values({
      key: SITE_SETTINGS_KEY,
      value: parsed.data,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: siteSettings.key,
      set: { value: parsed.data, updatedAt: new Date() },
    });
  refreshSite();
  return { ok: true };
}

/** Which saved location is the Chiro's own address (footer, contact). */
export async function setHomeLocation(id: number) {
  await requireAdminAuth();
  await db.transaction(async (tx) => {
    await tx
      .update(locations)
      .set({ isHome: false })
      .where(and(eq(locations.isHome, true), ne(locations.id, id)));
    await tx
      .update(locations)
      .set({ isHome: true, updatedAt: new Date() })
      .where(eq(locations.id, id));
  });
  refreshSite();
}
