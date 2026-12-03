"use client";

import { useEffect } from "react";
import { ButtonLink } from "~/components/site/button-link";
import { Container } from "~/components/site/container";
import { RetryButton } from "~/components/site/retry-button";
import { StatusPage } from "~/components/site/status-page";

export default function Error({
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
    <Container>
      <StatusPage
        lead="Hier liep iets"
        highlight="mis"
        actions={
          <>
            <RetryButton reset={reset} />
            <ButtonLink href="/" variant="secondary">
              Naar de homepage
            </ButtonLink>
          </>
        }
      >
        <p>
          Deze pagina kon niet laden. Dat ligt aan ons, niet aan jou. Probeer
          het opnieuw, of kom straks terug.
        </p>
      </StatusPage>
    </Container>
  );
}
