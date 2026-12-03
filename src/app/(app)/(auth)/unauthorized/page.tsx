import { SignOutButton } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { ButtonLink } from "~/components/site/button-link";
import { StatusPage } from "~/components/site/status-page";

type Props = { searchParams: Promise<{ reden?: string }> };

export default async function UnauthorizedPage({ searchParams }: Props) {
  const [{ reden }, { userId }] = await Promise.all([searchParams, auth()]);

  if (reden === "beheerder") {
    return (
      <StatusPage
        lead="Enkel voor"
        highlight="beheerders"
        actions={
          <ButtonLink href="/beheer">Terug naar het websitebeheer</ButtonLink>
        }
      >
        <p>
          Als leiding kan je alles bekijken, maar dit kan enkel een beheerder
          aanpassen. Vraag het aan iemand van de hoofdleiding.
        </p>
      </StatusPage>
    );
  }

  return (
    <StatusPage
      lead="Nog geen"
      highlight="toegang"
      actions={
        userId ? (
          <>
            <ButtonLink href="/">Naar de website</ButtonLink>
            <SignOutButton redirectUrl="/">
              <button
                type="button"
                className="press border-ink/15 hover:border-ink/40 inline-flex min-h-12 items-center rounded-full border px-6 font-semibold"
              >
                Uitloggen
              </button>
            </SignOutButton>
          </>
        ) : (
          <ButtonLink href="/sign-in">Inloggen</ButtonLink>
        )
      }
    >
      {userId ? (
        <p>
          Je bent ingelogd, maar een beheerder moet je eerst toegang geven. Laat
          iemand van de hoofdleiding weten dat je een account hebt.
        </p>
      ) : (
        <p>Log in met je account van de leiding om verder te gaan.</p>
      )}
    </StatusPage>
  );
}
