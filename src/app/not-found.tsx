import { BrushUnderline } from "~/components/site/brush-underline";
import { ButtonLink } from "~/components/site/button-link";
import { Container } from "~/components/site/container";

export default function NotFound() {
  return (
    <Container className="flex min-h-[60vh] flex-col items-start justify-center py-20">
      <p className="text-bordeaux text-sm font-semibold tracking-widest uppercase">
        404
      </p>
      <h1 className="font-display mt-4 text-5xl leading-none font-extrabold tracking-tight sm:text-6xl">
        Deze pagina is{" "}
        <span className="relative inline-block">
          zoek
          <BrushUnderline className="absolute -bottom-2 left-0 h-3 w-full" />
        </span>
        .
      </h1>
      <p className="text-ink-soft mt-6 max-w-md text-lg">
        Misschien verhuisd, misschien nooit bestaan. Op de homepage vind je
        alles terug.
      </p>
      <div className="mt-8">
        <ButtonLink href="/">Naar de homepage</ButtonLink>
      </div>
    </Container>
  );
}
