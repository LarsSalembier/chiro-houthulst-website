"use client";

import { ClerkDegraded, ClerkFailed } from "@clerk/nextjs";
import { ButtonLink } from "~/components/site/button-link";
import { RetryButton } from "~/components/site/retry-button";
import { StatusPage } from "~/components/site/status-page";

/**
 * Around the sign-in and sign-up forms: when Clerk (the login system)
 * doesn't load, say so instead of showing an empty page; when it works
 * but is slow or partly down, a short note above the form.
 */
export function LoginStatus({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ClerkDegraded>
        <p
          role="status"
          className="bg-paper-deep text-ink-soft mx-auto mb-6 max-w-md rounded-2xl px-5 py-3 text-sm"
        >
          Inloggen is even trager dan normaal. Lukt het niet meteen, probeer het
          dan zo meteen opnieuw.
        </p>
      </ClerkDegraded>
      <ClerkFailed>
        <StatusPage
          lead="Inloggen lukt"
          highlight="even niet"
          actions={
            <>
              <RetryButton reset={() => window.location.reload()} />
              <ButtonLink href="/" variant="secondary">
                Naar de website
              </ButtonLink>
            </>
          }
        >
          <p>
            Het inlogsysteem (Clerk) laadt niet. De website zelf werkt gewoon;
            probeer straks opnieuw in te loggen.
          </p>
        </StatusPage>
      </ClerkFailed>
      {children}
    </>
  );
}
