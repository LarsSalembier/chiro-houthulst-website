import { AuthProviders } from "./auth-providers";

/** Admin and sign-in pages: plain container, no public-site sections. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 pt-4 pb-20 sm:px-8">
      <AuthProviders>{children}</AuthProviders>
    </div>
  );
}
