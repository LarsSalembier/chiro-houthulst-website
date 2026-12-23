"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useOffline } from "next/offline";
import { checkServices } from "~/lib/service-status";
import { ButtonLink } from "./button-link";
import { RetryButton } from "./retry-button";
import { StatusPage } from "./status-page";

/**
 * What an error boundary shows. Without internet it says so (it's not our
 * fault, nor yours) and loads the page again by itself once you're back
 * online; otherwise "hier liep iets mis" with a retry, and a retry by
 * itself every half minute.
 */
export function ErrorState({
  error,
  reset,
  home,
  children,
  diagnose = false,
}: {
  error: Error & { digest?: string };
  reset: () => void;
  home: { href: string; label: string };
  /** The explanation for a real error. */
  children: React.ReactNode;
  /**
   * Ask which service is down and say so (Websitebeheer: the people there
   * want to know whether it's the database or the login).
   */
  diagnose?: boolean;
}) {
  const router = useRouter();
  const flagged = useOffline();
  // Before hydration useOffline() is false; the browser knows already.
  const [browserOffline, setBrowserOffline] = useState(false);
  useEffect(() => {
    const update = () => setBrowserOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  const offline = flagged || browserOffline;

  useEffect(() => {
    console.error(error);
  }, [error]);

  // Back online: try again without a click.
  const [wasOffline, setWasOffline] = useState(offline);
  if (offline !== wasOffline) {
    setWasOffline(offline);
    if (!offline) {
      router.refresh();
      reset();
    }
  }

  // A server that's down (the database, say) mostly comes back by itself:
  // try again every half minute while the page is open.
  useEffect(() => {
    if (offline) return;
    const timer = window.setTimeout(() => {
      router.refresh();
      reset();
    }, 30_000);
    return () => window.clearTimeout(timer);
  }, [offline, router, reset]);

  // Which service is down, once, for the message.
  const [down, setDown] = useState<"database" | "login" | null>(null);
  useEffect(() => {
    if (!diagnose || offline) return;
    let stale = false;
    void checkServices().then((status) => {
      if (stale || !status) return;
      setDown(
        status.database === "down"
          ? "database"
          : status.login === "down"
            ? "login"
            : null,
      );
    });
    return () => {
      stale = true;
    };
  }, [diagnose, offline]);

  const actions = (
    <>
      <RetryButton reset={reset} />
      <ButtonLink href={home.href} variant="secondary">
        {home.label}
      </ButtonLink>
    </>
  );

  if (down === "database") {
    return (
      <StatusPage
        lead="De database is even"
        highlight="onbereikbaar"
        actions={actions}
      >
        <p>
          Niets van je werk is verloren: wat al opgeslagen was, staat er nog. We
          proberen het elke halve minuut vanzelf opnieuw.
        </p>
      </StatusPage>
    );
  }

  if (down === "login") {
    return (
      <StatusPage lead="Inloggen lukt" highlight="even niet" actions={actions}>
        <p>
          Het inlogsysteem (Clerk) reageert niet. De website zelf werkt gewoon;
          Websitebeheer komt terug zodra Clerk dat doet.
        </p>
      </StatusPage>
    );
  }

  if (offline) {
    return (
      <StatusPage lead="Even geen" highlight="bereik">
        <p>
          Op kamp hebben we dat ook soms. Zodra je weer internet hebt, laadt
          deze pagina vanzelf.
        </p>
      </StatusPage>
    );
  }

  return (
    <StatusPage lead="Hier liep iets" highlight="mis" actions={actions}>
      {children}
    </StatusPage>
  );
}
