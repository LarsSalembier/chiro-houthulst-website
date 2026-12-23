"use client";

import { useEffect, useState } from "react";
import { useOffline } from "next/offline";
import { Wifi, WifiOff } from "lucide-react";
import { cn } from "~/lib/cn";

/**
 * A small notice at the bottom while there's no internet, and a short
 * "terug online" when it's back. Meanwhile Next.js keeps navigations and
 * saves waiting and sends them once the connection returns
 * (experimental.useOffline), so nothing is lost.
 */
export function ConnectionNotice() {
  const offline = useOffline();
  const [seen, setSeen] = useState(offline);
  const [back, setBack] = useState(false);
  if (offline !== seen) {
    setSeen(offline);
    setBack(!offline);
  }

  useEffect(() => {
    if (!back) return;
    const timer = window.setTimeout(() => setBack(false), 3000);
    return () => window.clearTimeout(timer);
  }, [back]);

  const shown = offline || back;
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-[70] flex justify-center px-4"
    >
      {shown && (
        <p
          key={offline ? "offline" : "online"}
          className={cn(
            "rise pointer-events-auto flex max-w-md items-center gap-3 rounded-full px-5 py-3 text-sm font-medium shadow-[0_1px_2px_rgb(0_0_0/0.08),0_8px_24px_rgb(0_0_0/0.16)]",
            offline ? "bg-ink text-paper" : "bg-bordeaux text-paper",
          )}
        >
          {offline ? (
            <>
              <WifiOff className="size-4 shrink-0" aria-hidden="true" />
              <span>
                Je bent offline. We gaan verder zodra je internet terug is.
              </span>
            </>
          ) : (
            <>
              <Wifi className="size-4 shrink-0" aria-hidden="true" />
              <span>Je bent terug online.</span>
            </>
          )}
        </p>
      )}
    </div>
  );
}
