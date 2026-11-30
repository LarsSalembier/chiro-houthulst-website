import { cn } from "~/lib/cn";

/** Hand-drawn stroke, echoing the brush lettering of our logo. */
export function BrushUnderline({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 300 24"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cn("text-bordeaux pointer-events-none", className)}
    >
      <path
        d="M4 16C46 7 108 4 170 6c42 1.4 84 5 126 9"
        fill="none"
        stroke="currentColor"
        strokeWidth="7"
        strokeLinecap="round"
      />
    </svg>
  );
}
