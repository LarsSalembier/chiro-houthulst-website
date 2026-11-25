import Link from "next/link";
import { buttonVariants } from "@heroui/styles";
import { cn } from "~/lib/cn";

type LinkButtonProps = {
  href: string;
  children: React.ReactNode;
  className?: string;
  variant?:
    | "primary"
    | "secondary"
    | "tertiary"
    | "outline"
    | "ghost"
    | "danger"
    | "danger-soft";
  size?: "sm" | "md" | "lg";
  isIconOnly?: boolean;
  target?: string;
  rel?: string;
  "aria-label"?: string;
};

/** Next.js Link styled with HeroUI button variants (Button has no href in v3). */
export default function LinkButton({
  href,
  children,
  className,
  variant = "primary",
  size = "md",
  isIconOnly,
  target,
  rel,
  "aria-label": ariaLabel,
}: LinkButtonProps) {
  const classes = cn(
    buttonVariants({ variant, size, isIconOnly }),
    className,
  );

  if (target === "_blank" || href.startsWith("http")) {
    return (
      <a
        href={href}
        className={classes}
        target={target}
        rel={rel ?? (target === "_blank" ? "noopener noreferrer" : undefined)}
        aria-label={ariaLabel}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={classes} aria-label={ariaLabel}>
      {children}
    </Link>
  );
}
