import { Card, CardBody, CardHeader } from "@heroui/card";
import { Button } from "@heroui/button";
import { ArrowRight, Tent, Shield, Calendar, Settings } from "lucide-react";
import BlogTextNoAnimation from "~/components/ui/blog-text-no-animation";
import { getLeidingUser, hasAdminRole } from "~/lib/auth";
import { redirect } from "next/navigation";

export default async function Beheer() {
  const session = await getLeidingUser();
  if (!session) redirect("/unauthorized");
  const isAdmin = hasAdminRole(session.user);

  return (
    <>
      <BlogTextNoAnimation className="pt-16">
        <div className="mb-12">
          <h1 className="mb-4 text-4xl font-bold">Beheer</h1>
          <p className="max-w-2xl text-xl text-gray-600">
            {isAdmin
              ? "Beheer kalender, tentverhuur, contacten en gebruikers."
              : "Bekijk kalender, tentverhuur en contactgegevens (alleen lezen)."}
          </p>
        </div>
      </BlogTextNoAnimation>

      <div className="mx-auto max-w-6xl px-4 pb-16">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {isAdmin && (
            <Card className="flex flex-col">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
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
              </CardHeader>
              <CardBody className="flex flex-1 flex-col pt-0">
                <p className="mb-4 flex-1 text-gray-700">
                  Maak gebruikers leiding (read-only) of administrator.
                </p>
                <Button
                  color="danger"
                  variant="bordered"
                  as="a"
                  href="/beheer/users"
                  endContent={<ArrowRight className="h-4 w-4" />}
                >
                  Gebruikersbeheer
                </Button>
              </CardBody>
            </Card>
          )}

          <Card className="flex flex-col">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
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
            </CardHeader>
            <CardBody className="flex flex-1 flex-col pt-0">
              <p className="mb-4 flex-1 text-gray-700">
                {isAdmin
                  ? "Voeg evenementen toe, bewerk of verwijder ze."
                  : "Bekijk de evenementen (wijzigen kan alleen een beheerder)."}
              </p>
              <Button
                color="primary"
                variant="bordered"
                as="a"
                href="/beheer/kalender"
                endContent={<ArrowRight className="h-4 w-4" />}
              >
                Kalender
              </Button>
            </CardBody>
          </Card>

          <Card className="flex flex-col">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-orange-100 p-3">
                  <Tent className="h-8 w-8 text-orange-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold">Tentverhuur</h2>
                  <p className="text-sm text-gray-600">Tentencatalogus</p>
                </div>
              </div>
            </CardHeader>
            <CardBody className="flex flex-1 flex-col pt-0">
              <p className="mb-4 flex-1 text-gray-700">
                {isAdmin
                  ? "Beheer tenten, prijzen en voorwaarden."
                  : "Bekijk de tentencatalogus (wijzigen kan alleen een beheerder)."}
              </p>
              <Button
                color="warning"
                variant="bordered"
                as="a"
                href="/beheer/tentverhuur"
                endContent={<ArrowRight className="h-4 w-4" />}
              >
                Tentverhuur
              </Button>
            </CardBody>
          </Card>

          <Card className="flex flex-col">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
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
            </CardHeader>
            <CardBody className="flex flex-1 flex-col pt-0">
              <p className="mb-4 flex-1 text-gray-700">
                {isAdmin
                  ? "Beheer contactgegevens van hoofdleiding en VB&apos;s."
                  : "Bekijk contactgegevens (wijzigen kan alleen een beheerder)."}
              </p>
              <Button
                color="default"
                variant="bordered"
                as="a"
                href="/beheer/instellingen"
                endContent={<ArrowRight className="h-4 w-4" />}
              >
                Instellingen
              </Button>
            </CardBody>
          </Card>
        </div>
      </div>
    </>
  );
}
