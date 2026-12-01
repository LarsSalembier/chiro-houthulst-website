"use client";

import { Show, SignOutButton } from "@clerk/nextjs";
import { ButtonLink } from "~/components/site/button-link";

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-[50vh] flex-col items-start justify-center py-16">
      <h1 className="font-display text-5xl leading-none font-bold tracking-tight">
        Nog geen toegang.
      </h1>
      <p className="text-ink-soft mt-6 max-w-md text-lg leading-relaxed">
        Je bent ingelogd, maar je account heeft nog geen rol. Vraag een
        beheerder om je toegang te geven als leiding.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <ButtonLink href="/">Naar de homepage</ButtonLink>
        <Show when="signed-in">
          <SignOutButton redirectUrl="/">
            <button
              type="button"
              className="press border-ink/15 hover:border-ink/40 inline-flex min-h-12 items-center rounded-full border px-6 font-semibold"
            >
              Uitloggen
            </button>
          </SignOutButton>
        </Show>
        <Show when="signed-out">
          <ButtonLink href="/sign-in" variant="secondary">
            Inloggen
          </ButtonLink>
        </Show>
      </div>
    </div>
  );
}
