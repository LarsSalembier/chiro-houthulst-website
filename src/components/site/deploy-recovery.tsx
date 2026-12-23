"use client";

import { useEffect } from "react";

const RELOADED = "chiro-reloaded-for-deploy";

/** The errors a browser gives for a code file of an older deploy. */
const STALE_CODE =
  /ChunkLoadError|Loading (CSS )?chunk [\w-]+ failed|Failed to fetch dynamically imported module|Importing a module script failed/i;

/**
 * A tab that was open during a deploy can ask for code files that are gone
 * (without Vercel's Skew Protection, a Pro feature). Then reload once, so
 * the visitor gets the new version instead of an error page. Once per tab
 * session, so a real problem can't cause a reload loop.
 */
export function DeployRecovery() {
  useEffect(() => {
    const recover = (message: string) => {
      if (!STALE_CODE.test(message)) return;
      try {
        if (sessionStorage.getItem(RELOADED)) return;
        sessionStorage.setItem(RELOADED, "1");
      } catch {
        return;
      }
      window.location.reload();
    };
    const onError = (event: ErrorEvent) =>
      recover(`${event.error?.name ?? ""} ${event.message}`);
    const onRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason as { name?: string; message?: string };
      recover(`${reason?.name ?? ""} ${reason?.message ?? String(reason)}`);
    };
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);
  return null;
}
