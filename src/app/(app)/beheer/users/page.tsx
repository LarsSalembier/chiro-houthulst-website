import { Users } from "lucide-react";
import BlogText from "~/components/ui/blog-text";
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

      <BlogText animate={false}>
        <div className="mb-8">
          <div className="flex items-center gap-4">
            <div className="rounded-lg bg-green-100 p-4">
              <Users className="h-16 w-16 text-green-600" />
            </div>
            <div className="flex flex-col justify-center">
              <h1 className="!mt-0 !mb-0 !pt-0 !pb-0 text-4xl leading-tight font-bold">
                Gebruikersbeheer
              </h1>
              <p className="mt-1 !mb-0 !pb-0 text-base text-gray-600">
                {users.length} gebruikers. Geef hier leiding en beheerders hun
                rol.
              </p>
            </div>
          </div>
        </div>
      </BlogText>

      <div className="mx-auto max-w-6xl">
        <AdminUserManagement users={users} />
      </div>
    </>
  );
}
