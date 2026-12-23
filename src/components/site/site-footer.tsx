import Link from "next/link";
import FacebookIcon from "~/components/icons/facebook-icon";
import InstagramIcon from "~/components/icons/instagram-icon";
import { site } from "~/content/site";
import { getFrameSettings } from "~/features/settings/queries";
import { Container } from "./container";
import { LeidingLink } from "./leiding-link";
import { Logo } from "./logo";

const legalLinks = [
  { label: "Verzekering", href: "/verzekeringen" },
  { label: "Privacyverklaring", href: "/privacyverklaring" },
  { label: "Cookiebeleid", href: "/cookie-policy" },
];

export async function SiteFooter() {
  const settings = await getFrameSettings();
  const { home } = settings;
  return (
    <footer className="border-ink/10 bg-paper-deep border-t">
      <Container className="flex flex-col gap-10 py-12 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-col gap-4">
          <Logo />
          {(home || settings.email) && (
            <address className="text-ink-soft text-sm leading-relaxed not-italic">
              {home && (
                <>
                  {home.street}, {home.postalCode} {home.city}
                  <br />
                </>
              )}
              {settings.email && (
                <a
                  href={`mailto:${settings.email}`}
                  className="hover:text-ink underline"
                >
                  {settings.email}
                </a>
              )}
            </address>
          )}
          <div className="flex gap-2">
            {settings.facebookUrl && (
              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chiro Houthulst op Facebook (opent in een nieuw tabblad)"
                className="press border-ink/15 hover:border-ink/40 grid size-11 place-items-center rounded-full border"
              >
                <FacebookIcon size={20} />
              </a>
            )}
            {settings.instagramUrl && (
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chiro Houthulst op Instagram (opent in een nieuw tabblad)"
                className="press border-ink/15 hover:border-ink/40 grid size-11 place-items-center rounded-full border"
              >
                <InstagramIcon size={20} />
              </a>
            )}
          </div>
        </div>

        <nav aria-label="Footer">
          <ul className="-my-3 flex flex-col text-sm">
            {legalLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-ink-soft hover:text-ink block py-3 transition-colors"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <LeidingLink className="text-ink-soft hover:text-ink block py-3 transition-colors" />
            </li>
          </ul>
        </nav>
      </Container>
      <Container>
        <div className="border-ink/10 text-ink-soft flex flex-col gap-1 border-t py-6 text-xs sm:flex-row sm:justify-between">
          <p>
            © {new Date().getFullYear()} {site.name}
          </p>
          <p>Website door Lars Salembier</p>
        </div>
      </Container>
    </footer>
  );
}
