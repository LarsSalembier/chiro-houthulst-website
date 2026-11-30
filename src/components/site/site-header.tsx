"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { navigation } from "~/content/site";
import { cn } from "~/lib/cn";
import { Container } from "./container";
import { Logo } from "./logo";

/** Icon shown/hidden in place: cross-fade with a slight blur and scale. */
const iconState = (visible: boolean) =>
  cn(
    "absolute inset-0 size-6 transition-[opacity,transform,filter] duration-200 ease-out will-change-transform",
    visible
      ? "scale-100 opacity-100 blur-none"
      : "scale-75 opacity-0 blur-[2px]",
  );

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <header className="bg-paper/85 border-ink/10 sticky top-0 z-50 border-b backdrop-blur-md">
        <Container className="flex h-16 items-center justify-between gap-6">
          <Logo onClick={() => setOpen(false)} />

          <nav aria-label="Hoofdmenu" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {navigation.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-ink-soft hover:text-ink hover:bg-paper-deep rounded-full px-3.5 py-2 text-[15px] font-medium transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <button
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
          "bg-paper fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto transition-[opacity,visibility] duration-200 ease-out lg:hidden",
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
                    "transition-[opacity,transform] duration-200 ease-out will-change-transform",
                    open
                      ? "translate-y-0 opacity-100"
                      : "-translate-y-1.5 opacity-0",
                  )}
                >
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="font-display block py-4 text-2xl font-semibold"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        </nav>
      </div>
    </>
  );
}
