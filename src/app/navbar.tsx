"use client";

import { useState } from "react";
import { Link } from "@heroui/react";
import FacebookIcon from "~/components/icons/facebook-icon";
import InstagramIcon from "~/components/icons/instagram-icon";
import ChiroHouthulstIcon from "~/components/icons/chiro-houthulst-icon";
import LinkButton from "~/components/buttons/link-button";
import NextLink from "next/link";
import { Show, UserButton } from "@clerk/nextjs";

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const menuItems = [
    { name: "Welkom", href: "/" },
    { name: "Kalender", href: "/#kalender" },
    { name: "Chirozondagen", href: "/#chirozondagen" },
    { name: "Kamp", href: "/#kamp" },
    { name: "Inschrijven", href: "/#inschrijven" },
    { name: "Tentenverhuur", href: "/tentverhuur" },
    { name: "Uniform", href: "/#uniform" },
    { name: "Verzekering", href: "/verzekeringen" },
    { name: "Contact", href: "/#contact" },
    { name: "Privacyverklaring", href: "/privacyverklaring" },
    { name: "Cookie Policy", href: "/cookie-policy" },
    { name: "Beheer", href: "/beheer" },
  ];

  return (
    <nav className="border-separator bg-background/70 sticky top-0 z-40 w-full border-b backdrop-blur-lg">
      <header className="container mx-auto flex h-16 items-center justify-between gap-4 px-4 sm:px-8 md:px-16 xl:px-32">
        <div className="flex items-center gap-6">
          <button
            type="button"
            className="lg:hidden"
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            <svg
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {isMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
          <NextLink href="/" className="flex items-center gap-2">
            <ChiroHouthulstIcon
              aria-hidden="true"
              focusable="false"
              role="presentation"
              color="black"
            />
            <p className="hidden font-semibold text-inherit sm:flex">
              Sint-Jan Houthulst
            </p>
          </NextLink>
          <ul className="hidden items-center gap-6 lg:flex">
            <li>
              <Link href="/#kalender">Kalender</Link>
            </li>
            <li>
              <Link href="/tentverhuur">Tentenverhuur</Link>
            </li>
            <li>
              <Link href="/verzekeringen">Verzekering</Link>
            </li>
            <li className="hidden xl:list-item">
              <Link href="/#chirozondagen">Zondag</Link>
            </li>
            <li className="hidden xl:list-item">
              <Link href="/#kamp">Kamp</Link>
            </li>
          </ul>
        </div>

        <div className="flex items-center gap-2">
          <LinkButton
            isIconOnly
            className="hidden sm:flex"
            aria-label="Ga naar onze Facebook-pagina"
            href="https://www.facebook.com/chirohouthulst"
            target="_blank"
            variant="ghost"
          >
            <FacebookIcon size={24} />
          </LinkButton>
          <LinkButton
            isIconOnly
            className="hidden sm:flex"
            aria-label="Ga naar onze Instagram-pagina"
            href="https://www.instagram.com/chirohouthulst"
            target="_blank"
            variant="ghost"
          >
            <InstagramIcon size={24} />
          </LinkButton>
          <Show when="signed-in">
            <UserButton />
          </Show>
        </div>
      </header>
      {isMenuOpen ? (
        <div className="border-separator border-t lg:hidden">
          <ul className="container mx-auto flex flex-col gap-1 px-4 py-3 sm:px-8 md:px-16 xl:px-32">
            {menuItems.map((item) => (
              <li key={item.href}>
                <Link
                  className="block py-2 text-lg"
                  href={item.href}
                  onPress={() => setIsMenuOpen(false)}
                >
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </nav>
  );
}
