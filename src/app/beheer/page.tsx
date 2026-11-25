import { ArrowRight, Tent, Shield, Calendar, Settings } from "lucide-react";
import BlogText from "~/components/ui/blog-text";
import LinkButton from "~/components/buttons/link-button";
import { getLeidingUser, hasAdminRole } from "~/lib/auth";
import { redirect } from "next/navigation";

export default async function Beheer() {
  const session = await getLeidingUser();
  if (!session) redirect("/unauthorized");
  const isAdmin = hasAdminRole(session.user);

  return (
    <>
      <BlogText className="pt-16" animate={false}>
        <div className="mb-12">
          <h1 className="mb-4 text-4xl font-bold">Beheer</h1>
          <p className="max-w-2xl text-xl text-gray-600">
            {isAdmin
              ? "Beheer kalender, tentverhuur, contacten en gebruikers."
              : "Bekijk kalender, tentverhuur en contactgegevens (alleen lezen)."}
          </p>
        </div>
      </BlogText>

      <div className="mx-auto max-w-6xl px-4 pb-16">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {isAdmin && (
            <section className="flex flex-col rounded-xl border border-separator bg-surface p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-3">
                <div className="rounded-lg bg-red-100 p-3">
                  <Shield className="h-8 w-8 text-red-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold">Gebruikersbeheer</h2>
                  <p className="text-sm text-gray-600">
                    Beheer gebruikers en rollen
                  </p>
                </div>
              </div>
              <p className="mb-4 flex-1 text-gray-700">
                Maak gebruikers leiding (read-only) of administrator.
              </p>
              <LinkButton href="/beheer/users" variant="danger">
                Gebruikersbeheer
                <ArrowRight className="h-4 w-4" />
              </LinkButton>
            </section>
          )}

          <section className="flex flex-col rounded-xl border border-separator bg-surface p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-3">
              <div className="rounded-lg bg-blue-100 p-3">
                <Calendar className="h-8 w-8 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold">Kalender</h2>
                <p className="text-sm text-gray-600">
                  Evenementen en activiteiten
                </p>
              </div>
            </div>
            <p className="mb-4 flex-1 text-gray-700">
              {isAdmin
                ? "Voeg evenementen toe, bewerk of verwijder ze."
                : "Bekijk de evenementen (wijzigen kan alleen een beheerder)."}
            </p>
            <LinkButton href="/beheer/kalender" variant="secondary">
              Kalender
              <ArrowRight className="h-4 w-4" />
            </LinkButton>
          </section>

          <section className="flex flex-col rounded-xl border border-separator bg-surface p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-3">
              <div className="rounded-lg bg-orange-100 p-3">
                <Tent className="h-8 w-8 text-orange-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold">Tentverhuur</h2>
                <p className="text-sm text-gray-600">Tentencatalogus</p>
              </div>
            </div>
            <p className="mb-4 flex-1 text-gray-700">
              {isAdmin
                ? "Beheer tenten, prijzen en voorwaarden."
                : "Bekijk de tentencatalogus (wijzigen kan alleen een beheerder)."}
            </p>
            <LinkButton href="/beheer/tentverhuur" variant="secondary">
              Tentverhuur
              <ArrowRight className="h-4 w-4" />
            </LinkButton>
          </section>

          <section className="flex flex-col rounded-xl border border-separator bg-surface p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-3">
              <div className="rounded-lg bg-gray-100 p-3">
                <Settings className="h-8 w-8 text-gray-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold">Instellingen</h2>
                <p className="text-sm text-gray-600">
                  Hoofdleiding en VB&apos;s
                </p>
              </div>
            </div>
            <p className="mb-4 flex-1 text-gray-700">
              {isAdmin
                ? "Beheer contactgegevens van hoofdleiding en VB&apos;s."
                : "Bekijk contactgegevens (wijzigen kan alleen een beheerder)."}
            </p>
            <LinkButton href="/beheer/instellingen" variant="secondary">
              Instellingen
              <ArrowRight className="h-4 w-4" />
            </LinkButton>
          </section>
        </div>
      </div>
    </>
  );
}
