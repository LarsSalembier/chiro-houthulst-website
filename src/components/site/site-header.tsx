"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Show, UserButton } from "@clerk/nextjs";
import { navigation } from "~/content/site";
import { cn } from "~/lib/cn";
import { Container } from "./container";
import { Logo } from "./logo";

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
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

          <div className="flex items-center gap-3">
            <Show when="signed-in">
              <UserButton />
            </Show>
            <button
              type="button"
              className="hover:bg-paper-deep -mr-2 rounded-full p-2 lg:hidden"
              aria-label={open ? "Menu sluiten" : "Menu openen"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <X className="size-6" /> : <Menu className="size-6" />}
            </button>
          </div>
        </Container>
      </header>

      {/* Outside <header>: its backdrop-filter would trap this fixed panel. */}
      <div
        id="mobile-menu"
        className={cn(
          "bg-paper fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto lg:hidden",
          open ? "block" : "hidden",
        )}
      >
        <nav aria-label="Mobiel menu">
          <Container>
            <ul className="divide-ink/10 flex flex-col divide-y py-4">
              {navigation.map((item) => (
                <li key={item.href}>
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
