import { redirect } from "next/navigation";
import { AdminHeader } from "~/components/admin/admin-header";
import { requireBeheerAccess } from "~/lib/auth";
import { ProfileForm } from "./ProfileForm";

export default async function ProfilePage() {
  const access = await requireBeheerAccess();
  if (!access.person) redirect("/beheer");
  const {
    name,
    phone,
    email,
    photoUrl,
    note,
    birthYear,
    chiroSince,
    study,
    favoriteAdventure,
    favoriteSong,
    funFact,
  } = access.person;
  return (
    <>
      <AdminHeader
        title="Mijn gegevens"
        description="Zo sta je op de website. Je kan dit zelf aanpassen."
      />
      <ProfileForm
        initial={{
          name,
          phone,
          email,
          photoUrl,
          note,
          birthYear,
          chiroSince,
          study,
          favoriteAdventure,
          favoriteSong,
          funFact,
        }}
      />
    </>
  );
}
