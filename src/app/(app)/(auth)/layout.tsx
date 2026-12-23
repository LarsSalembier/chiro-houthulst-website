import Link from "next/link";
import { Logo } from "~/components/site/logo";

/** Sign-in and "no access" pages: just the logo and a way back. */
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="border-ink/10 border-b">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 sm:px-8">
          <Logo />
          <Link
            href="/"
            className="text-ink-soft hover:text-ink -mr-3 inline-flex min-h-11 items-center px-3 text-sm font-medium"
          >
            Naar de website
          </Link>
        </div>
      </header>
      <main
        id="inhoud"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl flex-1 px-5 sm:px-8"
      >
        {children}
      </main>
    </div>
  );
}
