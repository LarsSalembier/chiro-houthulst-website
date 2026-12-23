import { asc } from "drizzle-orm";
import { AdminHeader } from "~/components/admin/admin-header";
import { getPeople } from "~/features/people/queries";
import { requireAdminAuth } from "~/lib/auth";
import { db } from "~/server/db/db";
import { accounts, ageGroups } from "~/server/db/schema";
import { CopySignUpLink } from "../AdminUserManagement";
import { getSiteSettings } from "~/features/settings/queries";
import { LeidingAdmin } from "./LeidingAdmin";
import { OnWebsiteForm } from "./OnWebsiteForm";

export default async function LeidingPage() {
  const access = await requireAdminAuth();
  const [people, accountRows, groups, { home: _home, ...settings }] =
    await Promise.all([
      getPeople(),
      db.select().from(accounts).orderBy(asc(accounts.createdAt)),
      db.select().from(ageGroups),
      getSiteSettings(),
    ]);
  void _home;
  return (
    <>
      <AdminHeader
        title="Leiding en toegang"
        description="Wie in de Chiro zit, wat ze op de website mogen, en wie kan inloggen."
        action={<CopySignUpLink />}
      />
      <OnWebsiteForm initial={settings} canEdit={access.isAdmin} />
      <LeidingAdmin
        initialPeople={people}
        // The websitebeheerder stays out of sight for the beheerders.
        accounts={accountRows.filter(
          (a) => access.isSiteAdmin || !a.isSiteAdmin,
        )}
        groups={groups}
        me={access.userId}
        isSiteAdmin={access.isSiteAdmin}
      />
    </>
  );
}
