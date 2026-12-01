"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { cn } from "~/lib/cn";

const items = [
  { label: "Overzicht", href: "/beheer", adminOnly: false },
  { label: "Kalender", href: "/beheer/kalender", adminOnly: false },
  { label: "Tenten", href: "/beheer/tentverhuur", adminOnly: false },
  { label: "Contacten", href: "/beheer/instellingen", adminOnly: false },
  { label: "Gebruikers", href: "/beheer/users", adminOnly: true },
];

export function AdminNav({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname();

  return (
    <div className="border-ink/10 -mx-5 flex items-center justify-between gap-4 border-b pr-5 sm:mx-0 sm:pr-0">
      <nav aria-label="Admin" className="min-w-0">
        <ul className="flex gap-1 overflow-x-auto pl-5 sm:pl-0">
          {items
            .filter((item) => isAdmin || !item.adminOnly)
            .map((item) => {
              const active =
                item.href === "/beheer"
                  ? pathname === "/beheer"
                  : pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "-mb-px flex min-h-12 items-center border-b-2 px-3 font-medium whitespace-nowrap transition-colors",
                      active
                        ? "border-bordeaux text-ink"
                        : "text-ink-soft hover:text-ink border-transparent",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
        </ul>
      </nav>
      <UserButton />
    </div>
  );
}
