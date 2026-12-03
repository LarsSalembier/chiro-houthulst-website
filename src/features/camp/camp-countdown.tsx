"use client";

import { useEffect, useRef, useState } from "react";
import { sleepsHeadline, sleepsUntil } from "./countdown";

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
    <span className="relative inline-block h-[1em] w-[0.6em] overflow-hidden select-none">
      <span
        className="absolute inset-x-0 top-0 flex flex-col transition-transform duration-300 ease-in-out will-change-transform motion-reduce:transition-none"
        style={{ transform: `translate3d(0, -${value}em, 0)` }}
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

const STORAGE_KEY = "kamp-keer-slapen";

function fireConfetti() {
  void import("canvas-confetti").then(({ default: confetti }) => {
    const colors = ["#f2b800", "#2e9a48", "#1f6fc5", "#d1312f", "#ffffff"];
    confetti({
      particleCount: 70,
      angle: 60,
      spread: 60,
      origin: { x: 0, y: 0.75 },
      colors,
    });
    confetti({
      particleCount: 70,
      angle: 120,
      spread: 60,
      origin: { x: 1, y: 0.75 },
      colors,
    });
  });
}

/**
 * The camp countdown: a headline in "keer slapen" that gets more excited as
 * camp comes closer, and a live clock (days, hours, minutes, seconds). The
 * days on the clock and the sleeps are the same number. Confetti when the
 * number went down since your last visit, and whenever you tap the clock.
 */
export function CampCountdown({
  start,
  serverNow,
}: {
  start: string;
  serverNow: number;
}) {
  const target = new Date(start).getTime();
  const [now, setNow] = useState(serverNow);
  // The page can be an hour old: compare sleeps only once the clock runs here.
  const [live, setLive] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tick = () => {
      setNow(Date.now());
      setLive(true);
    };
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, []);

  const sleeps = sleepsUntil(new Date(target), new Date(now));

  // Confetti when the countdown comes into view with fewer sleeps than you
  // saw last time. A first visit (or a new camp further away) just remembers.
  useEffect(() => {
    const node = ref.current;
    if (!live || !node) return;
    let seen: number | null = null;
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      seen = stored === null ? null : Number(stored);
    } catch {
      return;
    }
    if (seen === sleeps) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        try {
          window.localStorage.setItem(STORAGE_KEY, String(sleeps));
        } catch {
          return;
        }
        const fewer = seen !== null && Number.isFinite(seen) && sleeps < seen;
        const calm = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;
        if (fewer && !calm) fireConfetti();
      },
      { threshold: 0.6 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [live, sleeps]);

  if (now >= target) {
    return (
      <p className="font-display text-4xl leading-tight font-bold sm:text-5xl">
        We zijn op kamp!
      </p>
    );
  }

  const parts = partsUntil(target, now);

  return (
    <div ref={ref}>
      <h2 className="font-display text-3xl leading-tight font-bold text-balance sm:text-4xl">
        {sleepsHeadline(sleeps)}
      </h2>
      <button
        type="button"
        onClick={fireConfetti}
        aria-label={`Nog ${parts.days} dagen, ${parts.hours} uur en ${parts.minutes} minuten tot vertrek`}
        className="mt-8 block rounded-xl text-left focus-visible:outline-2 focus-visible:outline-offset-4"
      >
        <span
          role="timer"
          aria-hidden="true"
          className="flex gap-x-5 sm:gap-x-8"
        >
          <Unit
            value={parts.days}
            minDigits={1}
            label={parts.days === 1 ? "dag" : "dagen"}
          />
          <Unit value={parts.hours} minDigits={2} label="uren" />
          <Unit value={parts.minutes} minDigits={2} label="minuten" />
          <Unit value={parts.seconds} minDigits={2} label="seconden" />
        </span>
      </button>
    </div>
  );
}
