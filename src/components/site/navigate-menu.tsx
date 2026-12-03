"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, Navigation } from "lucide-react";
import { siApple, siGooglemaps, siWaze } from "simple-icons";
import { cn } from "~/lib/cn";

/**
 * "Route" as a small menu: open the address in Google Maps, Apple Kaarten
 * or Waze, whichever app you navigate with. Same look as "Zet in je agenda".
 */
export function NavigateMenu({
  address,
  googleUrl,
  className,
}: {
  /** Where to go, as you'd type it in a maps app. */
  address: string;
  /** A hand-picked Google Maps link for this place, if there is one. */
  googleUrl?: string | null;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const q = encodeURIComponent(address);
  const apps = [
    {
      label: "Google Maps",
      href:
        googleUrl ?? `https://www.google.com/maps/dir/?api=1&destination=${q}`,
      icon: <Brand path={siGooglemaps.path} color={`#${siGooglemaps.hex}`} />,
    },
    {
      label: "Apple Kaarten",
      href: `https://maps.apple.com/?daddr=${q}`,
      icon: <Brand path={siApple.path} color="currentColor" />,
    },
    {
      label: "Waze",
      href: `https://waze.com/ul?q=${q}&navigate=yes`,
      icon: <Brand path={siWaze.path} color={`#${siWaze.hex}`} />,
    },
  ];

  return (
    <div ref={root} className={cn("relative inline-block", className)}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen(!open)}
        className="press border-ink/15 hover:border-ink/40 inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold"
      >
        <Navigation className="size-4" aria-hidden="true" />
        Route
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
          className="bg-paper border-ink/10 absolute left-0 z-30 mt-2 min-w-56 overflow-hidden rounded-2xl border p-1.5 shadow-[0_1px_2px_rgb(0_0_0/0.06),0_8px_24px_rgb(0_0_0/0.1)]"
        >
          <ul>
            {apps.map((app) => (
              <li key={app.label}>
                <a
                  href={app.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setOpen(false)}
                  className="hover:bg-ink/[0.05] flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 font-medium"
                >
                  <span className="grid size-6 shrink-0 place-items-center">
                    {app.icon}
                  </span>
                  {app.label}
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

function Brand({ path, color }: { path: string; color: string }) {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" fill={color}>
      <path d={path} />
    </svg>
  );
}
