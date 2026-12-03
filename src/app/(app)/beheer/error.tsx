"use client";

import { useEffect } from "react";
import { ButtonLink } from "~/components/site/button-link";
import { RetryButton } from "~/components/site/retry-button";
import { StatusPage } from "~/components/site/status-page";

export default function BeheerError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <StatusPage
      lead="Hier liep iets"
      highlight="mis"
      actions={
        <>
          <RetryButton reset={reset} />
          <ButtonLink href="/beheer" variant="secondary">
            Naar het overzicht
          </ButtonLink>
        </>
      }
    >
      <p>
        Deze pagina kon niet laden. Niets van je werk is verloren: wat al
        opgeslagen was, staat er nog.
      </p>
    </StatusPage>
  );
}
