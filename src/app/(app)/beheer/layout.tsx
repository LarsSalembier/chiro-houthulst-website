import type { Metadata } from "next";
import { AdminShell } from "~/components/admin/admin-shell";
import { asc } from "drizzle-orm";
import { GalleryProvider } from "~/components/admin/gallery-context";
import { LocationsProvider } from "~/components/admin/locations-context";
import { db } from "~/server/db/db";
import { locations } from "~/server/db/schema";
import { getGallery } from "~/features/gallery/queries";
import { requireBeheerAccess } from "~/lib/auth";

export const metadata: Metadata = {
  title: { default: "Websitebeheer", template: "%s | Websitebeheer" },
  robots: { index: false, follow: false },
};

export default async function BeheerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const access = await requireBeheerAccess();
  const [gallery, places] = await Promise.all([
    getGallery(),
    db.select().from(locations).orderBy(asc(locations.name)),
  ]);
  const { account, person } = access;
  const roleLabel =
    access.isSiteAdmin && !person
      ? "Websitebeheerder"
      : person?.role === "hoofdleiding"
        ? "Hoofdleiding"
        : person?.role === "vb"
          ? "Volwassen begeleiding"
          : access.isAdmin
            ? "Beheerder"
            : "Leiding";

  return (
    <GalleryProvider initial={gallery}>
      <LocationsProvider initial={places}>
        <AdminShell
          user={{
            name: person?.name ?? account.name ?? "Leiding",
            email: account.email,
            imageUrl: person?.photoUrl ?? account.imageUrl,
            roleLabel,
            isAdmin: access.isAdmin,
            hasPerson: Boolean(person),
          }}
        >
          {children}
        </AdminShell>
      </LocationsProvider>
    </GalleryProvider>
  );
}
