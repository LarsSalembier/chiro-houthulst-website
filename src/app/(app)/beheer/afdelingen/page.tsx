import { asc } from "drizzle-orm";
import { redirect } from "next/navigation";
import { AdminHeader } from "~/components/admin/admin-header";
import { getLeidingUser } from "~/lib/auth";
import { db } from "~/server/db/db";
import { ageGroups } from "~/server/db/schema";
import AgeGroupsAdminClient from "./AgeGroupsAdminClient";

export default async function AgeGroupsAdminPage() {
  const session = await getLeidingUser();
  if (!session) redirect("/unauthorized");
  const canEdit = session.isAdmin;

  const groups = await db
    .select()
    .from(ageGroups)
    .orderBy(asc(ageGroups.order), asc(ageGroups.id));

  return (
    <>
      <AdminHeader
        title="Afdelingen"
        description="De afdelingen van dit Chirojaar. Activiteiten kunnen voor één of meer afdelingen zijn, en ouders filteren er de kalender mee."
      />
      <AgeGroupsAdminClient
        initialGroups={groups}
        canEdit={canEdit}
        editableIds={session.editableAfdelingIds}
      />
    </>
  );
}
