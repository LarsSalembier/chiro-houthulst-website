import Link from "next/link";
import { cn } from "~/lib/cn";

type Variant = "primary" | "secondary" | "light";

const variants: Record<Variant, string> = {
  primary:
    "bg-bordeaux text-paper hover:bg-bordeaux-deep focus-visible:outline-bordeaux",
  secondary:
    "border border-ink/15 bg-transparent text-ink hover:border-ink/40 focus-visible:outline-ink",
  light: "bg-paper text-bordeaux hover:bg-white focus-visible:outline-paper",
};

export function ButtonLink({
  href,
  variant = "primary",
  className,
  children,
}: {
  href: string;
  variant?: Variant;
  className?: string;
  children: React.ReactNode;
}) {
  const classes = cn(
    "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
    variants[variant],
    className,
  );

  if (href.startsWith("http")) {
    return (
      <a
        href={href}
        className={classes}
        target="_blank"
        rel="noopener noreferrer"
      >
        {children}
      </a>
    );
  }

  // Local files (e.g. a PDF) are plain links, not client-side navigation.
  if (/\.[a-z0-9]+$/i.test(href)) {
    return (
      <a href={href} className={classes}>
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={classes}>
      {children}
    </Link>
  );
}
