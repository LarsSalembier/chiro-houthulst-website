"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { RotateCw } from "lucide-react";
import { cn } from "~/lib/cn";

/** Re-fetches the page and resets the error boundary. */
export function RetryButton({ reset }: { reset: () => void }) {
  const router = useRouter();
  const [isRetrying, startRetry] = useTransition();
  return (
    <button
      type="button"
      onClick={() =>
        startRetry(() => {
          router.refresh();
          reset();
        })
      }
      disabled={isRetrying}
      aria-busy={isRetrying}
      className="press bg-bordeaux text-paper hover:bg-bordeaux-deep inline-flex min-h-12 items-center gap-2 rounded-full px-6 font-semibold"
    >
      <RotateCw
        className={cn("size-4", isRetrying && "animate-spin")}
        aria-hidden="true"
      />
      {/* The spinning icon says it's busy; the label stays, so nothing shifts. */}
      Opnieuw proberen
    </button>
  );
}
