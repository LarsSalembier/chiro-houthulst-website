"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { RotateCw, TriangleAlert } from "lucide-react";
import { cn } from "~/lib/cn";

/** Inline error for a section whose data failed to load, with a retry. */
export function LoadError({
  message,
  className,
}: {
  message: string;
  className?: string;
}) {
  const router = useRouter();
  const [isRetrying, startRetry] = useTransition();

  return (
    <div
      role="alert"
      className={cn(
        "border-bordeaux/20 bg-bordeaux-soft text-bordeaux-deep flex flex-col items-start gap-4 rounded-3xl border px-6 py-5 sm:flex-row sm:items-center sm:justify-between",
        className,
      )}
    >
      <p className="flex items-start gap-3">
        <TriangleAlert
          className="text-bordeaux mt-0.5 size-5 shrink-0"
          aria-hidden="true"
        />
        <span>{message}</span>
      </p>
      <button
        type="button"
        onClick={() => startRetry(() => router.refresh())}
        disabled={isRetrying}
        aria-busy={isRetrying}
        className="press bg-bordeaux text-paper hover:bg-bordeaux-deep inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full px-5 font-semibold disabled:opacity-70"
      >
        <RotateCw
          className={cn("size-4", isRetrying && "animate-spin")}
          aria-hidden="true"
        />
        {/* The spinning icon says it's busy; the label stays, so nothing shifts. */}
        Opnieuw proberen
      </button>
    </div>
  );
}
