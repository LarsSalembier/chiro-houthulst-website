import { Users } from "lucide-react";
import BlogTextNoAnimation from "~/components/ui/blog-text-no-animation";
import BreadcrumbsWrapper from "~/components/ui/breadcrumbs-wrapper";
import { requireAdminAuth } from "~/lib/auth";
import { getAllUsers } from "../actions";
import AdminUserManagement from "../AdminUserManagement";

export default async function UserManagementPage() {
  await requireAdminAuth();
  const users = await getAllUsers();

  const breadcrumbItems = [
    { href: "/beheer", label: "Beheer" },
    { label: "Gebruikersbeheer" },
  ];

  return (
    <>
      <BreadcrumbsWrapper items={breadcrumbItems} />

      <BlogTextNoAnimation>
        <div className="mb-8">
          <div className="flex items-center gap-4">
            <div className="rounded-lg bg-green-100 p-4">
              <Users className="h-16 w-16 text-green-600" />
            </div>
            <div className="flex flex-col justify-center">
              <h1 className="!mb-0 !mt-0 !pb-0 !pt-0 text-4xl font-bold leading-tight">
                Gebruikersbeheer
              </h1>
              <p className="!mb-0 mt-1 !pb-0 text-base text-gray-600">
                Beheer gebruikers en hun rollen • {users.length} gebruikers
              </p>
            </div>
          </div>
        </div>
      </BlogTextNoAnimation>

      <div className="mx-auto max-w-6xl">
        <AdminUserManagement users={users} />
      </div>
    </>
  );
}
