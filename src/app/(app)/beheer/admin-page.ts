import "server-only";

import { redirect } from "next/navigation";
import { getSiteSettings } from "~/features/settings/queries";
import { getLeidingUser } from "~/lib/auth";

/** Session check plus the settings, for the settings pages in beheer. */
export async function loadSettingsPage() {
  const session = await getLeidingUser();
  if (!session) redirect("/unauthorized");
  const { home: _home, ...settings } = await getSiteSettings();
  void _home;
  return { settings, canEdit: session.isAdmin };
}
