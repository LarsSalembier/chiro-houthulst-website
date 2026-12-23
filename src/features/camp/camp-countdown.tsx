"use client";

import { useEffect, useState } from "react";
import { ExternalLink } from "~/components/site/external-link";
import { brusselsDay } from "~/features/calendar/time";
import {
  campProgress,
  campProgressLine,
  sleepsHeadline,
  sleepsUntil,
} from "./countdown";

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

/** Two strips of 0–9 on top of each other; a digit rests in the lower one. */
const STRIP = Array.from({ length: 20 }, (_, i) => i % 10);

/**
 * One digit that rolls to its new value instead of swapping. The clock only
 * counts down, so the new digit always comes in from above: a lower digit
 * sits above in the strip, and a wrap (0 → 9, 00 → 59) rolls into the upper
 * strip, then jumps back to the same digit in the lower one unseen.
 */
function Digit({ value }: { value: number }) {
  const [state, setState] = useState({ value, slot: 10 + value, roll: true });
  if (state.value !== value) {
    setState({
      value,
      slot: value < state.value ? 10 + value : value,
      roll: true,
    });
  }
  return (
    <span className="relative inline-block h-[1em] w-[0.6em] overflow-hidden select-none">
      <span
        className={
          state.roll
            ? "absolute inset-x-0 top-0 flex flex-col transition-transform duration-300 ease-in-out will-change-transform motion-reduce:transition-none"
            : "absolute inset-x-0 top-0 flex flex-col"
        }
        style={{ transform: `translate3d(0, -${state.slot}em, 0)` }}
        onTransitionEnd={() => {
          if (state.slot < 10) {
            setState({ ...state, slot: state.slot + 10, roll: false });
          }
        }}
      >
        {STRIP.map((digit, index) => (
          <span key={index} className="block h-[1em] text-center leading-none">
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
    <div className="flex flex-col" aria-hidden="true">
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
 * The camp countdown: a headline in "keer slapen" that gets more excited as
 * camp comes closer, and a live clock (days, hours, minutes, seconds). The
 * days on the clock and the sleeps are the same number. From departure until the last day it shows how camp is going instead.
 */
export function CampCountdown({
  start,
  lastDay,
  serverNow,
  instagramUrl,
  facebookUrl,
}: {
  start: string;
  /** "YYYY-MM-DD", the day we come back. */
  lastDay: string;
  serverNow: number;
  instagramUrl: string | null;
  facebookUrl: string | null;
}) {
  const target = new Date(start).getTime();
  const [now, setNow] = useState(serverNow);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, []);

  const sleeps = sleepsUntil(new Date(target), new Date(now));

  if (now >= target) {
    return (
      <CampUnderway
        progress={campProgress(
          brusselsDay(new Date(target)),
          lastDay,
          new Date(now),
        )}
        instagramUrl={instagramUrl}
        facebookUrl={facebookUrl}
      />
    );
  }

  const parts = partsUntil(target, now);

  return (
    <div>
      <h2 className="font-display text-3xl leading-tight font-bold text-balance sm:text-4xl">
        {sleepsHeadline(sleeps)}
      </h2>
      <div
        role="timer"
        aria-label={`Nog ${parts.days} dagen, ${parts.hours} uur en ${parts.minutes} minuten tot vertrek`}
        className="mt-8 flex gap-x-5 sm:gap-x-8"
      >
        <Unit
          value={parts.days}
          minDigits={1}
          label={parts.days === 1 ? "dag" : "dagen"}
        />
        <Unit value={parts.hours} minDigits={2} label="uren" />
        <Unit value={parts.minutes} minDigits={2} label="minuten" />
        <Unit value={parts.seconds} minDigits={2} label="seconden" />
      </div>
    </div>
  );
}

/** During camp: the day we're at, when we're back, and where to follow us. */
function CampUnderway({
  progress,
  instagramUrl,
  facebookUrl,
}: {
  progress: ReturnType<typeof campProgress>;
  instagramUrl: string | null;
  facebookUrl: string | null;
}) {
  const socials = [
    instagramUrl && { href: instagramUrl, label: "Instagram" },
    facebookUrl && { href: facebookUrl, label: "Facebook" },
  ].filter((s): s is { href: string; label: string } => Boolean(s));
  const linkClass =
    "text-bordeaux-soft decoration-bordeaux-soft/40 hover:decoration-bordeaux-soft";
  return (
    <div>
      <h2 className="font-display text-4xl leading-tight font-bold sm:text-5xl">
        We zijn op kamp!
      </h2>
      <p className="mt-4 text-xl leading-relaxed">
        {campProgressLine(progress)}
      </p>
      {socials.length > 0 && (
        <p className="text-bordeaux-soft/85 mt-4 text-lg">
          Volg ons kamp op{" "}
          {socials.map((s, i) => (
            <span key={s.href}>
              {i > 0 && " en "}
              <ExternalLink href={s.href} className={linkClass}>
                {s.label}
              </ExternalLink>
            </span>
          ))}
          .
        </p>
      )}
    </div>
  );
}
