"use client";

import { usePathname } from "next/navigation";
import { ViewTransition } from "react";

/**
 * Going to another page: the old one fades out and the new one rises in,
 * while the header and footer stay put (styles: globals.css). Keyed on the
 * path, so changes within a page don't animate. Browsers without view
 * transitions just switch.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <ViewTransition
      key={pathname}
      enter="page-in"
      exit="page-out"
      default="none"
    >
      <div>{children}</div>
    </ViewTransition>
  );
}
