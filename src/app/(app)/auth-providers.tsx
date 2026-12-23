"use client";

import { ClerkProvider } from "@clerk/nextjs";
import { nlNL } from "@clerk/localizations";
import { I18nProvider } from "@heroui/react";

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
      {/* Date and time fields in Belgian order: dd/mm/jjjj, 24 uur. */}
      <I18nProvider locale="nl-BE">{children}</I18nProvider>
    </ClerkProvider>
  );
}
