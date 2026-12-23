import { BrushUnderline } from "./brush-underline";
import { cn } from "~/lib/cn";

/**
 * Every "something's off" page (not found, error, no access) looks the same:
 * a short headline with one brushed word, a plain explanation, a way out.
 */
export function StatusPage({
  lead,
  highlight,
  tail = ".",
  children,
  actions,
  className,
}: {
  lead: string;
  highlight: string;
  tail?: string;
  children: React.ReactNode;
  /** The way out; none when the page fixes itself (offline). */
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex min-h-[60vh] flex-col items-start justify-center py-16 sm:py-20",
        className,
      )}
    >
      <h1 className="font-display text-[clamp(2.5rem,9vw,4rem)] leading-[1.05] font-bold tracking-tight text-balance">
        {lead}{" "}
        <span className="relative inline-block whitespace-nowrap">
          {highlight}
          <BrushUnderline className="absolute bottom-[-0.12em] left-0 h-[0.22em] w-full" />
        </span>
        {tail}
      </h1>
      <div className="text-ink-soft mt-6 max-w-md space-y-3 text-lg leading-relaxed">
        {children}
      </div>
      {actions && <div className="mt-8 flex flex-wrap gap-3">{actions}</div>}
    </div>
  );
}
