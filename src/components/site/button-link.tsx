import Link from "next/link";
import { cn } from "~/lib/cn";
import { ExternalMark } from "./external-link";

type Variant = "primary" | "secondary" | "light" | "text";

const variants: Record<Variant, string> = {
  primary:
    "bg-bordeaux text-paper hover:bg-bordeaux-deep focus-visible:outline-bordeaux",
  secondary:
    "border border-ink/15 bg-transparent text-ink hover:border-ink/40 focus-visible:outline-ink",
  light: "bg-paper text-bordeaux hover:bg-white focus-visible:outline-paper",
  /** Secondary action next to a big CTA: no box, so the CTA stays dominant. */
  text: "!px-0 text-ink hover:text-bordeaux focus-visible:outline-ink",
};

type Size = "md" | "lg" | "xl";

/** Text line-height is half the button height in every size. */
const sizes: Record<Size, string> = {
  md: "min-h-12 px-6 text-base",
  lg: "min-h-14 px-7 text-lg",
  xl: "min-h-16 px-8 text-2xl",
};

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
}: {
  href: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  children: React.ReactNode;
}) {
  const classes = cn(
    "press group inline-flex items-center justify-center gap-2 rounded-full font-semibold focus-visible:outline-2 focus-visible:outline-offset-2",
    sizes[size],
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
        <ExternalMark />
      </a>
    );
  }

  // Local files (e.g. a PDF) are plain links, not client-side navigation.
  if (/\.[a-z0-9]+(\?.*)?$/i.test(href)) {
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
