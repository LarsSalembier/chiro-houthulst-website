import { cn } from "~/lib/cn";

/** The age group's colour as a small dot; a ring when it has none. */
export function AgeGroupDot({
  color,
  className,
}: {
  color: string | null;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-block size-2.5 shrink-0 rounded-full",
        !color && "ring-ink/30 ring-1 ring-inset",
        className,
      )}
      style={color ? { backgroundColor: color } : undefined}
    />
  );
}
