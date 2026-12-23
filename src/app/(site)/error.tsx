"use client";

import { Container } from "~/components/site/container";
import { ErrorState } from "~/components/site/error-state";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <Container>
      <ErrorState
        error={error}
        reset={reset}
        home={{ href: "/", label: "Naar de homepage" }}
      >
        <p>
          Deze pagina kon niet laden. Dat ligt aan ons, niet aan jou. Probeer
          het opnieuw, of kom straks terug.
        </p>
      </ErrorState>
    </Container>
  );
}
