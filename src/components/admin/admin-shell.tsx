"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SignOutButton, useClerk } from "@clerk/nextjs";
import { Button, Drawer, useOverlayState } from "@heroui/react";
import {
  CalendarDays,
  CircleUser,
  Globe,
  House,
  IdCard,
  Images,
  LayoutGrid,
  LogOut,
  Menu,
  Settings2,
  Tent,
  UserCog,
  Users,
  ShieldCheck,
} from "lucide-react";
import ChiroHouthulstIcon from "~/components/icons/chiro-houthulst-icon";
import { cn } from "~/lib/cn";

type NavItem = {
  label: string;
  href: string;
  icon: typeof CalendarDays;
  adminOnly?: boolean;
};

/** Beheer in a few headed groups, so related pages sit together. */
export const NAV: { title: string | null; items: NavItem[] }[] = [
  {
    title: null,
    items: [
      { label: "Overzicht", href: "/beheer", icon: LayoutGrid },
      { label: "Kalender", href: "/beheer/kalender", icon: CalendarDays },
    ],
  },
  {
    title: "Onze Chiro",
    items: [
      { label: "Afdelingen", href: "/beheer/afdelingen", icon: Users },
      {
        label: "Leiding en toegang",
        href: "/beheer/leiding",
        icon: UserCog,
        adminOnly: true,
      },
      {
        label: "Verzekering",
        href: "/beheer/verzekering",
        icon: ShieldCheck,
      },
    ],
  },
  {
    title: "Website",
    items: [
      { label: "Homepage", href: "/beheer/homepage", icon: House },
      { label: "Galerij", href: "/beheer/galerij", icon: Images },
      { label: "Algemeen", href: "/beheer/algemeen", icon: Settings2 },
    ],
  },
  {
    title: "Verhuur",
    items: [{ label: "Tenten", href: "/beheer/tentverhuur", icon: Tent }],
  },
];

/** One look for every row in the sidebar: 40px high, 15px text. */
const ITEM =
  "flex min-h-10 items-center gap-2.5 rounded-lg px-2.5 text-[15px] transition-colors";

export type AdminUser = {
  name: string;
  email: string | null;
  imageUrl: string | null;
  /** "Hoofdleiding", "Leiding", "Websitebeheerder"… */
  roleLabel: string;
  isAdmin: boolean;
  /** Linked to a person, so they have a profile to edit. */
  hasPerson: boolean;
};

/**
 * Beheer's own frame: a sidebar on wide screens, a top bar with a slide-in
 * menu on phones. Who is signed in, and signing out, are always one tap away.
 */
/** Pages that bring their own screen (the live homepage editor). */
const FULL_SCREEN = ["/beheer/homepage", "/beheer/verzekering"];

export function AdminShell({
  user,
  children,
}: {
  user: AdminUser;
  children: React.ReactNode;
}) {
  const menu = useOverlayState();
  const pathname = usePathname();

  // Close the phone menu after navigating.
  useEffect(() => {
    menu.close();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // The homepage is edited on the page itself, full screen, without the shell.
  if (FULL_SCREEN.includes(pathname)) return <>{children}</>;

  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[14.5rem_1fr]">
      <a
        href="#inhoud"
        className="bg-bordeaux text-paper sr-only z-[60] rounded-full px-5 py-3 font-semibold focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Naar de inhoud
      </a>

      {/* Sidebar */}
      <aside className="border-ink/10 hidden border-r lg:block">
        <div className="sticky top-0 flex h-svh flex-col">
          <SidebarContent user={user} pathname={pathname} />
        </div>
      </aside>

      {/* Phone top bar */}
      <header className="border-ink/10 bg-paper/90 sticky top-0 z-40 flex h-16 items-center justify-between border-b px-4 backdrop-blur-md lg:hidden">
        <Brand />
        <Button
          isIconOnly
          variant="ghost"
          aria-label="Menu openen"
          onPress={menu.open}
          className="size-11"
        >
          <Menu className="size-6" />
        </Button>
      </header>
      <Drawer state={menu}>
        <Drawer.Backdrop>
          <Drawer.Content placement="left" className="w-[min(20rem,85vw)]">
            <Drawer.Dialog
              aria-label="Menu"
              className="bg-paper-deep h-full p-0"
            >
              <Drawer.CloseTrigger />
              <div className="flex h-full flex-col">
                <SidebarContent user={user} pathname={pathname} />
              </div>
            </Drawer.Dialog>
          </Drawer.Content>
        </Drawer.Backdrop>
      </Drawer>

      <main id="inhoud" className="min-w-0">
        <div className="mx-auto w-full max-w-6xl px-5 pb-20 sm:px-8 lg:px-12">
          {children}
        </div>
      </main>
    </div>
  );
}

function Brand() {
  return (
    <Link href="/beheer" className="flex min-h-11 items-center gap-2.5">
      <ChiroHouthulstIcon size={32} color="var(--color-ink)" />
      <span className="leading-tight">
        <span className="font-display block text-base font-bold">
          Chiro Houthulst
        </span>
        <span className="text-ink-soft block text-xs">Websitebeheer</span>
      </span>
    </Link>
  );
}

function SidebarContent({
  user,
  pathname,
}: {
  user: AdminUser;
  pathname: string;
}) {
  const { openUserProfile } = useClerk();

  return (
    <>
      <div className="px-5 pt-5 pb-4">
        <Brand />
      </div>

      <nav aria-label="Websitebeheer" className="flex-1 overflow-y-auto px-3">
        <div className="space-y-5">
          {NAV.map((section) => {
            const items = section.items.filter(
              (item) => user.isAdmin || !item.adminOnly,
            );
            if (items.length === 0) return null;
            return (
              <div key={section.title ?? "start"}>
                {section.title && (
                  <p className="text-ink-soft/80 mb-1 px-2.5 text-xs font-semibold">
                    {section.title}
                  </p>
                )}
                <ul className="space-y-0.5">
                  {items.map((item) => {
                    const active =
                      item.href === "/beheer"
                        ? pathname === "/beheer"
                        : pathname.startsWith(item.href);
                    const Icon = item.icon;
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            ITEM,
                            active
                              ? "bg-ink/[0.06] text-ink font-semibold"
                              : "text-ink-soft hover:bg-ink/[0.04] hover:text-ink",
                          )}
                        >
                          <Icon
                            className={cn(
                              "size-[18px] shrink-0",
                              active && "text-bordeaux",
                            )}
                            aria-hidden="true"
                          />
                          {item.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>

        <div className="border-ink/10 mt-4 border-t pt-4">
          <Link
            href="/"
            className={cn(
              ITEM,
              "text-ink-soft hover:bg-ink/[0.04] hover:text-ink",
            )}
          >
            <Globe className="size-[18px] shrink-0" aria-hidden="true" />
            Naar de website
          </Link>
        </div>
      </nav>

      <div className="border-ink/10 border-t p-4">
        <div className="flex items-center gap-3">
          {user.imageUrl ? (
            <Image
              src={user.imageUrl}
              alt=""
              width={40}
              height={40}
              unoptimized
              className="size-10 shrink-0 rounded-full object-cover"
            />
          ) : (
            <span className="bg-bordeaux text-paper grid size-10 shrink-0 place-items-center rounded-full font-semibold">
              {user.name.charAt(0).toUpperCase()}
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate font-medium">{user.name}</p>
            <p className="text-ink-soft truncate text-sm">{user.roleLabel}</p>
          </div>
        </div>
        <div className="mt-3 space-y-0.5">
          {user.hasPerson && (
            <Link
              href="/beheer/profiel"
              className={cn(
                ITEM,
                "text-ink-soft hover:bg-ink/[0.04] hover:text-ink",
              )}
            >
              <IdCard className="size-[18px] shrink-0" aria-hidden="true" />
              Mijn gegevens
            </Link>
          )}
          <button
            type="button"
            onClick={() => openUserProfile()}
            className={cn(
              ITEM,
              "text-ink-soft hover:bg-ink/[0.04] hover:text-ink w-full text-left",
            )}
          >
            <CircleUser className="size-[18px] shrink-0" aria-hidden="true" />
            Mijn account
          </button>
          <SignOutButton redirectUrl="/">
            <button
              type="button"
              className={cn(
                ITEM,
                "text-ink-soft hover:bg-bordeaux/[0.07] hover:text-bordeaux w-full",
              )}
            >
              <LogOut className="size-[18px] shrink-0" aria-hidden="true" />
              Uitloggen
            </button>
          </SignOutButton>
        </div>
      </div>
    </>
  );
}
