"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";

/**
 * Clerk doesn't load on the public site (no cookies for visitors), but once
 * someone signed in, Clerk's readable `__client_uat` cookie is set (non-zero).
 * That's enough to say "Naar het websitebeheer" instead of "Inloggen".
 */
function signedIn() {
  return /(?:^|;\s*)__client_uat(?:_[^=]+)?=(?!0(?:;|$))\d+/.test(
    document.cookie,
  );
}

export function LeidingLink({ className }: { className?: string }) {
  const isSignedIn = useSyncExternalStore(
    () => () => {},
    signedIn,
    () => false,
  );
  return (
    <Link href="/beheer" className={className}>
      {isSignedIn ? "Naar het websitebeheer" : "Inloggen voor leiding"}
    </Link>
  );
}
