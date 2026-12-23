import { cn } from "~/lib/cn";

/**
 * While the leiding isn't announced yet: as many question marks as there
 * are leiding, and the promise that it comes. Nothing about who.
 */
export function LeidingSurprise({
  count,
  compact = false,
}: {
  count: number;
  compact?: boolean;
}) {
  const shown = Math.min(Math.max(count, 3), compact ? 5 : 12);
  return (
    <div>
      <ul aria-hidden="true" className="flex flex-wrap gap-3">
        {Array.from({ length: shown }, (_, i) => (
          <li
            key={i}
            style={{ rotate: `${((i * 37) % 11) - 5}deg` }}
            className={cn(
              "border-ink/20 font-display text-ink-soft grid place-items-center rounded-full border-2 border-dashed font-bold",
              compact ? "size-14 text-xl" : "size-20 text-3xl sm:size-24",
            )}
          >
            ?
          </li>
        ))}
      </ul>
      <p
        className={cn(
          "text-ink-soft mt-6 max-w-xl leading-relaxed",
          !compact && "text-lg",
        )}
      >
        Wie dit jaar leiding geeft, blijft nog even een verrassing. Kom zeker
        eens kijken op zondag, of hou Facebook in de gaten.
      </p>
    </div>
  );
}
