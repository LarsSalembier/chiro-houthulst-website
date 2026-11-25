import { requireBeheerAccess } from "~/lib/auth";

export default async function BeheerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireBeheerAccess();
  return children;
}
