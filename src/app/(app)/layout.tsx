import { AuthProviders } from "./auth-providers";

/** Admin and sign-in pages: Clerk loads here only, never on the public site. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <AuthProviders>{children}</AuthProviders>;
}
