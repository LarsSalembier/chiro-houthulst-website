import { asc } from "drizzle-orm";
import Link from "next/link";
import { AdminHeader } from "~/components/admin/admin-header";
import { getAccess } from "~/lib/auth";
import { db } from "~/server/db/db";
import { locations } from "~/server/db/schema";
import { loadSettingsPage } from "../admin-page";
import { GeneralForm } from "./GeneralForm";

export default async function GeneralPage() {
  const [{ settings, canEdit }, places, access] = await Promise.all([
    loadSettingsPage(),
    db.select().from(locations).orderBy(asc(locations.name)),
    getAccess(),
  ]);
  return (
    <>
      <AdminHeader
        title="Algemeen"
        description="Hoe mensen de Chiro bereiken: adres, e-mail en socials."
      />
      <GeneralForm initial={settings} places={places} canEdit={canEdit} />
      {access?.account.isSiteAdmin && (
        <p className="text-ink-soft mt-16 max-w-3xl text-sm">
          <Link href="/beheer/onderhoud" className="underline">
            Onderhoud
          </Link>{" "}
          (enkel voor de websitebeheerder)
        </p>
      )}
    </>
  );
}
