"use client";

import { useEffect, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { RotateCw } from "lucide-react";
import { Container } from "~/components/site/container";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();
  const [isRetrying, startRetry] = useTransition();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Container className="flex min-h-[60vh] flex-col items-start justify-center py-20">
      <h1 className="font-display text-5xl leading-none font-extrabold tracking-tight sm:text-6xl">
        Er liep iets mis.
      </h1>
      <p className="text-ink-soft mt-6 max-w-md text-lg">
        Deze pagina kon niet geladen worden. Probeer het opnieuw; lukt het nog
        steeds niet, kom dan later terug.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() =>
            startRetry(() => {
              router.refresh();
              reset();
            })
          }
          disabled={isRetrying}
          className="press bg-bordeaux text-paper hover:bg-bordeaux-deep inline-flex min-h-12 items-center gap-2 rounded-full px-6 font-semibold"
        >
          <RotateCw
            className={isRetrying ? "size-4 animate-spin" : "size-4"}
            aria-hidden="true"
          />
          {isRetrying ? "Bezig…" : "Opnieuw proberen"}
        </button>
        <Link
          href="/"
          className="press border-ink/15 hover:border-ink/40 inline-flex min-h-12 items-center rounded-full border px-6 font-semibold"
        >
          Naar de homepage
        </Link>
      </div>
    </Container>
  );
}
