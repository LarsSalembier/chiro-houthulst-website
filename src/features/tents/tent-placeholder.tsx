import { Tent } from "lucide-react";
import { cn } from "~/lib/cn";

/** Stands in for the photo of a tent that has none yet. */
export function TentPlaceholder({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "bg-ink/[0.06] text-ink/25 grid place-items-center",
        className,
      )}
    >
      <Tent className="h-1/3 w-1/3 max-w-16" strokeWidth={1.5} />
    </div>
  );
}
