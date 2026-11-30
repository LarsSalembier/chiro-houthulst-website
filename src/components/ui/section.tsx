import { type ReactNode } from "react";
import { cn } from "~/lib/cn";

interface SectionProps {
  id?: string;
  title: string;
  children: ReactNode;
  className?: string;
}

export function Section({ id, title, children, className }: SectionProps) {
  return (
    <section className={cn("w-full", className)} id={id}>
      <div className={cn("prose md:prose-xl w-full pb-4", className)}>
        <h2 className="pt-12 pb-2">{title}</h2>
      </div>
      {children}
    </section>
  );
}
