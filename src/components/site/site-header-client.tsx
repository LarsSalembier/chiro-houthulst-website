"use client";

import { useEffect, useRef, useState } from "react";
import { useDismiss } from "~/lib/use-dismiss";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { navigation } from "~/content/site";
import { cn } from "~/lib/cn";
import { scrollToHash } from "~/lib/scroll-to-hash";
import FacebookIcon from "~/components/icons/facebook-icon";
import InstagramIcon from "~/components/icons/instagram-icon";
import { Container } from "./container";
import { Logo } from "./logo";

/**
 * Icon shown/hidden in place: cross-fade with a slight blur and scale, on
 * its own GPU layer (transform-gpu) so phones don't hand it back and forth
 * between CPU and GPU.
 */
const iconState = (visible: boolean) =>
  cn(
    "absolute inset-0 size-6 transform-gpu transition-[opacity,transform,filter] duration-200 ease-out will-change-[opacity,transform,filter]",
    visible
      ? "scale-100 opacity-100 blur-none"
      : "scale-75 opacity-0 blur-[2px]",
  );

export type Socials = { facebook: string; instagram: string };

export function SiteHeaderClient({ socials }: { socials: Socials }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const menuButton = useRef<HTMLButtonElement>(null);

  /** On the homepage, "Contact" scrolls there visibly instead of jumping. */
  const onNavigate = (
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    setOpen(false);
    const modified =
      event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0;
    if (pathname !== "/" || !href.startsWith("/#") || modified) return;
    event.preventDefault();
    // A frame later, once the closed menu has released the page.
    requestAnimationFrame(() => {
      if (!scrollToHash(href.slice(1))) window.location.assign(href);
    });
  };

  useDismiss({ open, onClose: () => setOpen(false), trigger: menuButton });
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const behind = document.querySelectorAll<HTMLElement>("#inhoud, footer");
    behind.forEach((el) => (el.inert = open));
    return () => {
      document.body.style.overflow = "";
      behind.forEach((el) => (el.inert = false));
    };
  }, [open]);

  return (
    <>
      <header className="bg-paper/85 border-ink/10 sticky top-0 z-50 transform-gpu border-b backdrop-blur-md">
        <Container className="flex h-16 items-center justify-between gap-4 xl:gap-6">
          <Logo onClick={() => setOpen(false)} />

          <nav aria-label="Hoofdmenu" className="hidden lg:block">
            <ul className="flex items-center gap-0.5 xl:gap-1">
              {navigation.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={(event) => onNavigate(event, item.href)}
                    className="text-ink-soft hover:text-ink hover:bg-paper-deep rounded-full px-2.5 py-2 text-[15px] font-medium whitespace-nowrap transition-colors xl:px-3.5"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Both socials on every wide screen: news on Facebook, photos on Instagram. */}
          <div className="border-ink/10 hidden shrink-0 items-center gap-1 border-l pl-3 empty:hidden lg:flex xl:pl-4">
            {socials.facebook && (
              <a
                href={socials.facebook}
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook (opent in een nieuw tabblad)"
                className="press text-ink hover:bg-paper-deep grid size-10 place-items-center rounded-full"
              >
                <FacebookIcon size={22} />
              </a>
            )}
            {socials.instagram && (
              <a
                href={socials.instagram}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram (opent in een nieuw tabblad)"
                className="press text-ink hover:bg-paper-deep grid size-10 place-items-center rounded-full"
              >
                <InstagramIcon size={20} />
              </a>
            )}
          </div>

          <button
            ref={menuButton}
            type="button"
            className="press hover:bg-paper-deep -mr-2.5 grid size-11 place-items-center rounded-full lg:hidden"
            aria-label={open ? "Menu sluiten" : "Menu openen"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            <span className="relative size-6" aria-hidden="true">
              <Menu className={iconState(!open)} />
              <X className={iconState(open)} />
            </span>
          </button>
        </Container>
      </header>

      {/* Outside <header>: its backdrop-filter would trap this fixed panel. */}
      <div
        id="mobile-menu"
        inert={!open}
        className={cn(
          // Own GPU layer, so the fade doesn't repaint on the CPU.
          "bg-paper fixed inset-x-0 top-16 bottom-0 z-40 transform-gpu overflow-y-auto transition-[opacity,visibility] duration-200 ease-out will-change-[opacity] lg:hidden",
          open ? "visible opacity-100" : "invisible opacity-0",
        )}
      >
        <nav aria-label="Mobiel menu">
          <Container>
            <ul className="divide-ink/10 flex flex-col divide-y py-4">
              {navigation.map((item, index) => (
                <li
                  key={item.href}
                  style={{ transitionDelay: open ? `${index * 30}ms` : "0ms" }}
                  className={cn(
                    "transform-gpu transition-[opacity,transform] duration-200 ease-out will-change-[opacity,transform]",
                    open
                      ? "translate-y-0 opacity-100"
                      : "-translate-y-1.5 opacity-0",
                  )}
                >
                  <Link
                    href={item.href}
                    onClick={(event) => onNavigate(event, item.href)}
                    className="font-display block py-4 text-2xl font-semibold"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pb-10">
              {socials.facebook && (
                <a
                  href={socials.facebook}
                  target="_blank"
                  rel="noreferrer"
                  className="press bg-ink text-paper inline-flex min-h-12 items-center gap-2.5 rounded-full px-5 font-semibold"
                >
                  <FacebookIcon size={20} />
                  Volg ons op Facebook
                </a>
              )}
              {socials.instagram && (
                <a
                  href={socials.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="text-ink-soft hover:text-ink inline-flex min-h-12 items-center gap-2 font-medium"
                >
                  <InstagramIcon size={18} />
                  Instagram
                </a>
              )}
            </div>
          </Container>
        </nav>
      </div>
    </>
  );
}
