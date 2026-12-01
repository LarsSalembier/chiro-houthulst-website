import { cn } from "~/lib/cn";
import { Container } from "./container";

/** Long-form text pages (insurance, privacy, cookies). */
export function Prose({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Container className="py-14 sm:py-20">
      <article
        className={cn(
          "prose prose-lg prose-stone prose-headings:text-ink prose-lead:text-ink-soft prose-headings:font-display prose-headings:tracking-tight prose-h1:text-5xl prose-h1:font-bold prose-h2:font-bold prose-a:text-bordeaux prose-a:font-semibold prose-strong:text-ink prose-li:marker:text-bordeaux prose-th:text-ink prose-td:align-top text-ink-soft mx-auto max-w-3xl [&_td:last-child]:whitespace-nowrap [&_th:last-child]:whitespace-nowrap",
          className,
        )}
      >
        {children}
      </article>
    </Container>
  );
}
