import { cn } from "~/lib/cn";

/**
 * Hand-painted stroke under a word, echoing the brush lettering of our logo:
 * a filled shape that swells in the middle and tapers at both ends, with a
 * thinner dry-brush trail above it.
 */
export function BrushUnderline({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 44"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cn("text-bordeaux pointer-events-none", className)}
    >
      <path
        fill="currentColor"
        d="M3 33.5C42 24 96 17.5 160 14.8c64-2.6 132-1.4 196 3.4 14 1 26 2.4 37 4.1 4.2.7 5.4 4.3 1.9 6-10.5-1.2-22.6-2.1-36.4-2.9-64-3.6-128-4.2-192-1.2C108 26.8 58 32.5 13 40.6c-6.4 1.2-13.2-2.6-10-7.1Z"
      />
      <path
        fill="currentColor"
        opacity="0.55"
        d="M62 22.4c58-7.4 124-10.6 196-9.2 30 .6 58 2.1 82 4.3 2.6.2 2.6 1.6 0 1.7-26-1.1-54-1.8-84-1.9-70-.2-134 2.4-192 7.5-3 .3-4.6-2-2-2.4Z"
      />
    </svg>
  );
}
