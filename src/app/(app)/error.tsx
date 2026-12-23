"use client";

import { Container } from "~/components/site/container";
import { ErrorState } from "~/components/site/error-state";

/**
 * Websitebeheer's frame itself failed (the login check, or the database
 * behind it): say which service is down.
 */
export default function AppError({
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
        home={{ href: "/", label: "Naar de website" }}
        diagnose
      >
        <p>
          Websitebeheer kon niet laden. Niets van je werk is verloren: wat al
          opgeslagen was, staat er nog.
        </p>
      </ErrorState>
    </Container>
  );
}
