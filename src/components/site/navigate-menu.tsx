"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useDismiss } from "~/lib/use-dismiss";
import { ArrowUpRight, ChevronDown, Navigation } from "lucide-react";
import { cn } from "~/lib/cn";

/**
 * "Navigeren": a menu that starts navigation to a place in Google Maps,
 * Apple Maps or Waze, whichever app you use. Each opens in the app on a
 * phone that has it, and in the browser otherwise.
 *
 * Text links with the official product names, no logos: Apple doesn't allow
 * its logo or app icons on other websites without a licence (and its names
 * stay in English), Google asks for text links like "Open with Google
 * Maps", and Waze wants its logo approved first.
 */
export function NavigateMenu({
  destination,
  googleUrl,
  className,
}: {
  /** Where to go, as you'd type it in a maps app (see routeDestination). */
  destination: string;
  /** A Google Maps link picked by hand in beheer, if there is one. */
  googleUrl?: string | null;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useDismiss({ open, onClose: () => setOpen(false), root, trigger });
  useEffect(() => {
    if (open) root.current?.querySelector<HTMLElement>("[data-app]")?.focus();
  }, [open]);

  const q = encodeURIComponent(destination);
  const apps = [
    {
      label: "Google Maps",
      hint: "Android, iPhone en browser",
      href:
        googleUrl || `https://www.google.com/maps/dir/?api=1&destination=${q}`,
    },
    {
      label: "Apple Maps",
      hint: "iPhone, iPad en Mac",
      href: `https://maps.apple.com/?daddr=${q}&dirflg=d`,
    },
    {
      label: "Waze",
      hint: "Met live verkeersinfo",
      // https://developers.google.com/waze/deeplinks
      href: `https://waze.com/ul?q=${q}&navigate=yes`,
    },
  ];

  return (
    <div ref={root} className={cn("relative inline-block", className)}>
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen(!open)}
        className="press bg-bordeaux text-paper hover:bg-bordeaux-deep focus-visible:outline-bordeaux inline-flex min-h-12 items-center gap-2 rounded-full px-5 text-base font-semibold focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <Navigation className="size-4.5" aria-hidden="true" />
        Navigeren
        <ChevronDown
          className={cn(
            "size-4 transform-gpu transition-transform duration-200",
            open && "rotate-180",
          )}
          aria-hidden="true"
        />
      </button>
      {open && (
        <div
          id={menuId}
          className="menu-pop bg-paper border-ink/10 absolute left-0 z-30 mt-2 w-72 max-w-[calc(100vw-2rem)] origin-top-left rounded-2xl border p-2 shadow-[0_1px_2px_rgb(0_0_0/0.06),0_8px_24px_rgb(0_0_0/0.1)]"
        >
          <p className="text-ink-soft px-3 pt-1 pb-2 text-sm">Navigeer met</p>
          <ul>
            {apps.map((app) => (
              <li key={app.label}>
                <a
                  data-app
                  href={app.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setOpen(false)}
                  className="group/app hover:bg-ink/5 focus-visible:bg-ink/5 flex min-h-14 items-center justify-between gap-3 rounded-xl px-3 py-2 outline-none"
                >
                  <span className="leading-tight">
                    <span className="block font-semibold">{app.label}</span>
                    <span className="text-ink-soft block text-sm">
                      {app.hint}
                    </span>
                  </span>
                  <ArrowUpRight
                    className="text-ink-soft group-hover/app:text-bordeaux size-4 shrink-0 transition-colors"
                    aria-hidden="true"
                  />
                  <span className="sr-only"> (opent in een nieuw tabblad)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
