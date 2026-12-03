import { asc } from "drizzle-orm";
import { redirect } from "next/navigation";
import { AdminHeader } from "~/components/admin/admin-header";
import { getLeidingUser } from "~/lib/auth";
import { db } from "~/server/db/db";
import { photos } from "~/server/db/schema";
import { PhotosAdminClient } from "./PhotosAdminClient";

export default async function PhotosPage() {
  const session = await getLeidingUser();
  if (!session) redirect("/unauthorized");
  const rows = await db
    .select()
    .from(photos)
    .orderBy(asc(photos.order), asc(photos.id));
  return (
    <>
      <AdminHeader
        title="Galerij"
        description="Foto's van de Chiro, om overal te kiezen. Kies welke in de fotostrook op de homepage staan, en welke een activiteit zonder eigen foto mag krijgen."
      />
      <PhotosAdminClient initial={rows} canEdit={session.isAdmin} />
    </>
  );
}
