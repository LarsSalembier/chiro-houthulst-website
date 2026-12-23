"use client";

import { ErrorState } from "~/components/site/error-state";

export default function BeheerError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ErrorState
      error={error}
      reset={reset}
      home={{ href: "/beheer", label: "Naar het overzicht" }}
      diagnose
    >
      <p>
        Deze pagina kon niet laden. Niets van je werk is verloren: wat al
        opgeslagen was, staat er nog.
      </p>
    </ErrorState>
  );
}
