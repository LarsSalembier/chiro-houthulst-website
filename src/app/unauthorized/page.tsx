"use client";

import { Show, SignOutButton } from "@clerk/nextjs";
import { Button } from "@heroui/react";
import { Home } from "lucide-react";
import BlogText from "~/components/ui/blog-text";
import LinkButton from "~/components/buttons/link-button";

export default function UnauthorizedPage() {
  return (
    <BlogText className="pt-16" animate={false}>
      <h1>Geen toegang</h1>
      <p>
        Je bent wel ingelogd, maar hebt geen rechten voor Beheer. Vraag een
        beheerder om je de rol <strong>leiding</strong> (alleen lezen) of{" "}
        <strong>admin</strong> te geven.
      </p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <LinkButton href="/" variant="tertiary" className="w-full sm:w-auto">
          <Home className="h-4 w-4" />
          Naar homepage
        </LinkButton>

        <Show when="signed-in">
          <SignOutButton redirectUrl="/">
            <Button variant="secondary" className="w-full sm:w-auto">
              Uitloggen
            </Button>
          </SignOutButton>
        </Show>

        <Show when="signed-out">
          <LinkButton
            href="/sign-in"
            variant="secondary"
            className="w-full sm:w-auto"
          >
            Inloggen
          </LinkButton>
        </Show>
      </div>
    </BlogText>
  );
}
