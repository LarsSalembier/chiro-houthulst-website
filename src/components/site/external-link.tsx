import { ArrowUpRight } from "lucide-react";
import { cn } from "~/lib/cn";

/** Marker for links that leave the site: a small ↗ plus screen-reader text. */
export function ExternalMark() {
  return (
    <>
      <ArrowUpRight
        className="ml-0.5 inline size-[0.85em] shrink-0 align-[-0.1em]"
        aria-hidden="true"
      />
      <span className="sr-only"> (opent in een nieuw tabblad)</span>
    </>
  );
}

/** Text link to another website. Always opens in a new tab and says so. */
export function ExternalLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "text-bordeaux decoration-bordeaux/40 hover:decoration-bordeaux font-medium underline underline-offset-4",
        className,
      )}
    >
      {children}
      <ExternalMark />
    </a>
  );
}
