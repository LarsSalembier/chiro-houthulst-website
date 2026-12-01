"use client";

import { useEffect, useState } from "react";

type Parts = { days: number; hours: number; minutes: number; seconds: number };

function partsUntil(target: number, now: number): Parts {
  const total = Math.max(0, Math.floor((target - now) / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

/** One digit that rolls to its new value instead of swapping. */
function Digit({ value }: { value: number }) {
  return (
    <span className="relative inline-block h-[1em] w-[0.6em] overflow-hidden">
      <span
        className="absolute inset-x-0 top-0 flex flex-col transition-transform duration-300 ease-in-out will-change-transform"
        style={{ transform: `translateY(-${value}em)` }}
      >
        {Array.from({ length: 10 }, (_, digit) => (
          <span key={digit} className="block h-[1em] text-center leading-none">
            {digit}
          </span>
        ))}
      </span>
    </span>
  );
}

function Unit({
  value,
  minDigits,
  label,
}: {
  value: number;
  minDigits: number;
  label: string;
}) {
  const digits = String(value).padStart(minDigits, "0").split("").map(Number);
  return (
    <div className="flex flex-col">
      <span className="font-display flex text-[2.6rem] leading-none font-bold tabular-nums sm:text-6xl lg:text-7xl">
        {digits.map((digit, index) => (
          <Digit key={digits.length - index} value={digit} />
        ))}
      </span>
      <span className="text-bordeaux-soft/80 mt-3 text-sm">{label}</span>
    </div>
  );
}

/**
 * Live countdown to camp, ticking every second. The server renders the first
 * frame (so there is no jump and it works without JavaScript); the browser
 * takes over after hydration.
 */
export function CampCountdown({
  start,
  serverNow,
  days,
}: {
  start: string;
  serverNow: number;
  days: number;
}) {
  const target = new Date(start).getTime();
  const [now, setNow] = useState(serverNow);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    // First tick right after hydration, then every second.
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, []);

  if (now >= target) {
    return (
      <p className="font-display text-4xl leading-tight font-bold sm:text-5xl">
        We zijn nu op kamp.
      </p>
    );
  }

  const parts = partsUntil(target, now);

  return (
    <div role="timer" aria-live="off">
      <p className="sr-only">
        Nog {days} {days === 1 ? "dag" : "dagen"} tot kamp.
      </p>
      <div aria-hidden="true" className="flex gap-x-5 sm:gap-x-8">
        <Unit value={parts.days} minDigits={1} label="dagen" />
        <Unit value={parts.hours} minDigits={2} label="uren" />
        <Unit value={parts.minutes} minDigits={2} label="minuten" />
        <Unit value={parts.seconds} minDigits={2} label="seconden" />
      </div>
    </div>
  );
}
