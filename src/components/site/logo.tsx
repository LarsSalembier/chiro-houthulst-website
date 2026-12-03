import Link from "next/link";
import ChiroHouthulstIcon from "~/components/icons/chiro-houthulst-icon";
import { site } from "~/content/site";

export function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      href="/"
      onClick={onClick}
      className="flex min-h-11 items-center gap-2.5"
      aria-label={`${site.shortName}, naar de homepage`}
    >
      <ChiroHouthulstIcon size={36} color="var(--color-ink)" />
      {/* The short name where the menu needs the room (1024–1280px). */}
      <span className="font-display text-lg leading-none font-bold tracking-tight whitespace-nowrap">
        <span className="lg:hidden xl:inline">{site.name}</span>
        <span className="hidden lg:inline xl:hidden">{site.shortName}</span>
      </span>
    </Link>
  );
}
