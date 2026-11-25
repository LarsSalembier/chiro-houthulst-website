import { type ReactNode } from "react";
import BlurFade from "../animation/blur-fade";
import { cn } from "~/lib/cn";

interface BlogTextProps {
  className?: string;
  children: ReactNode;
  maxWidth?: boolean;
  /** When false, skip BlurFade (beheer / unauthorized). Default true. */
  animate?: boolean;
}

export default function BlogText({
  className,
  children,
  maxWidth = true,
  animate = true,
}: BlogTextProps) {
  return (
    <div
      className={cn(
        "prose w-full self-start md:prose-lg",
        maxWidth && "max-w-none",
        className,
      )}
    >
      {animate ? <BlurFade delay={0.15}>{children}</BlurFade> : children}
    </div>
  );
}
