"use client";

import { ClerkProvider } from "@clerk/nextjs";
import { nlNL } from "@clerk/localizations";

/**
 * Clerk only loads on the admin and sign-in pages, so public visitors
 * download no login script and get no login cookies.
 */
export function AuthProviders({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider
      localization={nlNL}
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
      signInFallbackRedirectUrl="/beheer"
      signUpFallbackRedirectUrl="/beheer"
      afterSignOutUrl="/"
    >
      {children}
    </ClerkProvider>
  );
}
