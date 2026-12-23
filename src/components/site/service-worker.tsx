"use client";

import { useEffect } from "react";

/**
 * The emergency switch for public/sw.js. Should the service worker ever
 * misbehave: set this to false and deploy. Every browser then removes it
 * and its cache on the next visit, and the site works as if it never
 * existed (offline, the browser shows its own page again).
 */
const OFFLINE_PAGE = true;

/** Registers public/sw.js: our own page when there's no internet. */
export function ServiceWorker() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    if (OFFLINE_PAGE) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Without it the browser shows its own offline page; nothing breaks.
      });
      return;
    }
    void (async () => {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(registrations.map((r) => r.unregister()));
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((k) => k.startsWith("offline-"))
          .map((k) => caches.delete(k)),
      );
    })().catch(() => undefined);
  }, []);
  return null;
}
