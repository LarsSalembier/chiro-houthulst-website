"use client";

import { ClerkProvider } from "@clerk/nextjs";
import { HeroUIProvider } from "@heroui/react";
import { nlNL } from "@clerk/localizations";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider
      localization={nlNL}
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
      signInFallbackRedirectUrl="/beheer"
      signUpFallbackRedirectUrl="/beheer"
      afterSignOutUrl="/"
    >
      <HeroUIProvider>{children}</HeroUIProvider>
    </ClerkProvider>
  );
}
