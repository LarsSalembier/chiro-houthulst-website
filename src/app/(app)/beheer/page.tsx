import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminHeader } from "~/components/admin/admin-header";
import { getLeidingUser, hasAdminRole } from "~/lib/auth";

export default async function Beheer() {
  const session = await getLeidingUser();
  if (!session) redirect("/unauthorized");
  const isAdmin = hasAdminRole(session.user);

  const sections = [
    {
      title: "Kalender",
      href: "/beheer/kalender",
      body: isAdmin
        ? "Activiteiten toevoegen, aanpassen of verwijderen."
        : "De geplande activiteiten bekijken.",
    },
    {
      title: "Tenten",
      href: "/beheer/tentverhuur",
      body: isAdmin
        ? "Tenten, prijzen en huurvoorwaarden bijhouden."
        : "De tenten en huurvoorwaarden bekijken.",
    },
    {
      title: "Contacten",
      href: "/beheer/instellingen",
      body: isAdmin
        ? "De telefoonnummers van hoofdleiding en volwassen begeleiding op de website."
        : "De telefoonnummers op de website bekijken.",
    },
    ...(isAdmin
      ? [
          {
            title: "Gebruikers",
            href: "/beheer/users",
            body: "Leiding toegang geven en beheerders aanduiden.",
          },
        ]
      : []),
  ];

  return (
    <>
      <AdminHeader
        title="Overzicht"
        description={
          isAdmin
            ? "Hier hou je de inhoud van de website bij."
            : "Je kan alles bekijken. Aanpassen kan alleen een beheerder."
        }
      />
      <ul className="divide-ink/10 border-ink/10 divide-y border-y">
        {sections.map((section) => (
          <li key={section.href}>
            <Link
              href={section.href}
              className="group grid gap-1 py-6 sm:grid-cols-[12rem_1fr] sm:gap-8"
            >
              <span className="font-display decoration-bordeaux/40 text-xl leading-tight font-semibold underline-offset-4 group-hover:underline">
                {section.title}
              </span>
              <span className="text-ink-soft">{section.body}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
