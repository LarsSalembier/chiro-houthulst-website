import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminHeader } from "~/components/admin/admin-header";
import { getLeidingUser } from "~/lib/auth";

/** What each beheer page is for, in the same groups as the sidebar. */
const SECTIONS = [
  {
    title: "Planning",
    pages: [
      {
        title: "Kalender",
        href: "/beheer/kalender",
        body: "Activiteiten en de Chirozondagen plannen, aanpassen of schrappen.",
      },
    ],
  },
  {
    title: "Onze Chiro",
    pages: [
      {
        title: "Afdelingen",
        href: "/beheer/afdelingen",
        body: "De afdelingen van dit Chirojaar, samen of gesplitst, met hun leiding.",
      },
      {
        title: "Leiding en toegang",
        href: "/beheer/leiding",
        body: "Wie in de Chiro zit, wat ze op de website mogen, en wie kan inloggen.",
      },
      {
        title: "Verzekering",
        href: "/beheer/verzekering",
        body: "Wat de verzekering dekt, wat je doet bij een ongeval en het getuigschrift.",
      },
    ],
  },
  {
    title: "Website",
    pages: [
      {
        title: "Homepage",
        href: "/beheer/homepage",
        body: "Teksten en foto's op de voorpagina, ook lidgeld en uniform.",
      },
      {
        title: "Galerij",
        href: "/beheer/galerij",
        body: "De fotostrook op de homepage, en de foto's voor activiteiten zonder eigen foto.",
      },
      {
        title: "Algemeen",
        href: "/beheer/algemeen",
        body: "Adres, e-mail en socials.",
      },
    ],
  },
  {
    title: "Verhuur",
    pages: [
      {
        title: "Tenten",
        href: "/beheer/tentverhuur",
        body: "Tenten, prijzen en huurvoorwaarden.",
      },
    ],
  },
];

export default async function Beheer() {
  const session = await getLeidingUser();
  if (!session) redirect("/unauthorized");
  const isAdmin = session.isAdmin;
  const sections = SECTIONS;

  return (
    <>
      <AdminHeader
        title="Websitebeheer"
        description={
          isAdmin
            ? "Hier hou je de website van de Chiro bij."
            : "Je kan alles bekijken. Aanpassen kan alleen een beheerder."
        }
      />
      <div className="space-y-10">
        {sections.map((section) => (
          <section
            key={section.title}
            aria-labelledby={`sectie-${section.title}`}
          >
            <h2
              id={`sectie-${section.title}`}
              className="text-ink-soft mb-2 text-sm font-semibold"
            >
              {section.title}
            </h2>
            <ul className="divide-ink/10 border-ink/10 divide-y border-y">
              {section.pages.map((page) => (
                <li key={page.href}>
                  <Link
                    href={page.href}
                    className="group grid gap-1 py-4 sm:grid-cols-[14rem_1fr] sm:gap-8"
                  >
                    <span className="font-display decoration-bordeaux/40 text-lg leading-tight font-semibold underline-offset-4 group-hover:underline">
                      {page.title}
                    </span>
                    <span className="text-ink-soft">{page.body}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
