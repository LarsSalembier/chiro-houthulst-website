"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CalendarPlus, Check, Copy, Download } from "lucide-react";
import { siApple, siGooglecalendar } from "simple-icons";
import { cn } from "~/lib/cn";

/**
 * "Zet in je agenda" as a small menu: one tap for Apple, Google or Outlook,
 * or the .ics file for anything else. Same menu for one event and for
 * subscribing to the whole calendar.
 */

type EventTarget = {
  kind: "event";
  title: string;
  start: Date;
  end: Date | null;
  allDay: boolean;
  /** Brussels days, for all-day events. */
  firstDay: string;
  lastDay: string;
  location: string | null;
  details: string;
  icsHref: string;
};

type FeedTarget = {
  kind: "feed";
  name: string;
  /** https URL of the .ics feed. */
  feedUrl: string;
};

const compact = (date: Date) =>
  date
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
const nextDay = (day: string) => {
  const [y, m, d] = day.split("-").map(Number) as [number, number, number];
  return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
};

function eventLinks(e: EventTarget) {
  const end = e.end ?? new Date(e.start.getTime() + 60 * 60 * 1000);
  const google = new URL("https://calendar.google.com/calendar/render");
  google.searchParams.set("action", "TEMPLATE");
  google.searchParams.set("text", e.title);
  google.searchParams.set(
    "dates",
    e.allDay
      ? `${e.firstDay.replaceAll("-", "")}/${nextDay(e.lastDay).replaceAll("-", "")}`
      : `${compact(e.start)}/${compact(end)}`,
  );
  google.searchParams.set("details", e.details);
  if (e.location) google.searchParams.set("location", e.location);
  google.searchParams.set("ctz", "Europe/Brussels");

  const outlook = new URL("https://outlook.live.com/calendar/0/action/compose");
  outlook.searchParams.set("subject", e.title);
  outlook.searchParams.set("body", e.details);
  if (e.location) outlook.searchParams.set("location", e.location);
  if (e.allDay) {
    outlook.searchParams.set("allday", "true");
    outlook.searchParams.set("startdt", e.firstDay);
    outlook.searchParams.set("enddt", nextDay(e.lastDay));
  } else {
    outlook.searchParams.set("startdt", e.start.toISOString());
    outlook.searchParams.set("enddt", end.toISOString());
  }
  return {
    google: google.toString(),
    outlook: outlook.toString(),
    ics: e.icsHref,
  };
}

function feedLinks(f: FeedTarget) {
  const webcal = f.feedUrl.replace(/^https?:/, "webcal:");
  const outlook = new URL("https://outlook.live.com/calendar/0/addfromweb");
  outlook.searchParams.set("url", f.feedUrl);
  outlook.searchParams.set("name", f.name);
  return {
    google: `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcal)}`,
    apple: webcal,
    outlook: outlook.toString(),
  };
}

export function AddToCalendar({
  target,
  label = "Zet in je agenda",
  className,
}: {
  target: EventTarget | FeedTarget;
  label?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const items =
    target.kind === "event"
      ? (() => {
          const l = eventLinks(target);
          return [
            {
              label: "Apple Agenda",
              href: l.ics,
              icon: <Brand path={siApple.path} color="currentColor" />,
              hint: "iPhone, iPad en Mac",
            },
            {
              label: "Google Agenda",
              href: l.google,
              icon: <Brand path={siGooglecalendar.path} color="#4285F4" />,
              external: true,
            },
            {
              label: "Outlook",
              href: l.outlook,
              icon: <OutlookMark />,
              external: true,
            },
            {
              label: "Andere agenda",
              href: l.ics,
              icon: <Download className="size-5" aria-hidden="true" />,
              hint: "Download het .ics-bestand",
            },
          ];
        })()
      : (() => {
          const l = feedLinks(target);
          return [
            {
              label: "Apple Agenda",
              href: l.apple,
              icon: <Brand path={siApple.path} color="currentColor" />,
              hint: "iPhone, iPad en Mac",
            },
            {
              label: "Google Agenda",
              href: l.google,
              icon: <Brand path={siGooglecalendar.path} color="#4285F4" />,
              external: true,
            },
            {
              label: "Outlook",
              href: l.outlook,
              icon: <OutlookMark />,
              external: true,
            },
          ];
        })();

  const copy = async () => {
    if (target.kind !== "feed") return;
    try {
      await navigator.clipboard.writeText(target.feedUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div ref={root} className={cn("relative", className)}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen(!open)}
        className="press border-ink/15 hover:border-ink/40 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border px-6 font-semibold"
      >
        <CalendarPlus className="size-5" aria-hidden="true" />
        {label}
      </button>
      {open && (
        <div
          id={menuId}
          className="bg-paper border-ink/10 absolute right-0 left-0 z-30 mt-2 min-w-64 origin-top overflow-hidden rounded-2xl border p-1.5 shadow-[0_1px_2px_rgb(0_0_0/0.06),0_8px_24px_rgb(0_0_0/0.1)] sm:left-auto"
        >
          <ul>
            {items.map((item) => (
              <li key={item.label}>
                <a
                  href={item.href}
                  {...(item.external
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  onClick={() => setOpen(false)}
                  className="hover:bg-ink/[0.05] flex min-h-12 items-center gap-3 rounded-xl px-3 py-2"
                >
                  <span className="grid size-6 shrink-0 place-items-center">
                    {item.icon}
                  </span>
                  <span className="leading-tight">
                    <span className="block font-medium">{item.label}</span>
                    {"hint" in item && item.hint && (
                      <span className="text-ink-soft block text-xs">
                        {item.hint}
                      </span>
                    )}
                  </span>
                </a>
              </li>
            ))}
            {target.kind === "feed" && (
              <li>
                <button
                  type="button"
                  onClick={() => void copy()}
                  className="hover:bg-ink/[0.05] flex min-h-12 w-full items-center gap-3 rounded-xl px-3 py-2 text-left"
                >
                  <span className="grid size-6 shrink-0 place-items-center">
                    {copied ? (
                      <Check
                        className="text-bordeaux size-5"
                        aria-hidden="true"
                      />
                    ) : (
                      <Copy className="size-5" aria-hidden="true" />
                    )}
                  </span>
                  <span className="leading-tight">
                    <span className="block font-medium">
                      {copied ? "Gekopieerd" : "Link kopiëren"}
                    </span>
                    <span className="text-ink-soft block text-xs">
                      Voor een andere agenda-app
                    </span>
                  </span>
                </button>
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

function Brand({ path, color }: { path: string; color: string }) {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" fill={color}>
      <path d={path} />
    </svg>
  );
}

/** Outlook's mark: blue tile with a white O (simple-icons has no Microsoft logos). */
function OutlookMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <rect x="2" y="3" width="20" height="18" rx="3" fill="#0a64ad" />
      <ellipse
        cx="9.5"
        cy="12"
        rx="3.6"
        ry="4.4"
        fill="none"
        stroke="#fff"
        strokeWidth="2.2"
      />
      <path
        d="M15 8.5h4v7h-4"
        fill="none"
        stroke="#fff"
        strokeOpacity=".7"
        strokeWidth="1.6"
      />
    </svg>
  );
}

/**
 * Subscribe in one tap, with each calendar app's own logo so it's clear
 * what happens: the calendar shows up in that app and keeps itself updated.
 */
export function SubscribeOptions({
  name,
  feedUrl,
}: {
  name: string;
  /** https URL of the .ics feed. */
  feedUrl: string;
}) {
  const links = feedLinks({ kind: "feed", name, feedUrl });
  const [copied, setCopied] = useState(false);
  const options = [
    {
      label: "Apple Agenda",
      hint: "iPhone, iPad en Mac",
      href: links.apple,
      icon: <Brand path={siApple.path} color="currentColor" />,
    },
    {
      label: "Google Agenda",
      hint: "Android en computer",
      href: links.google,
      icon: <Brand path={siGooglecalendar.path} color="#4285F4" />,
      external: true,
    },
    {
      label: "Outlook",
      hint: "Outlook.com en Office",
      href: links.outlook,
      icon: <OutlookMark />,
      external: true,
    },
  ];
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(feedUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };
  const item =
    "press border-ink/15 hover:border-ink/40 flex min-h-14 items-center gap-3 rounded-2xl border px-4 py-2 text-left";
  return (
    <ul className="grid grid-cols-2 gap-2 lg:grid-cols-4">
      {options.map((o) => (
        <li key={o.label}>
          <a
            href={o.href}
            {...(o.external
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
            className={item}
          >
            <span className="grid size-6 shrink-0 place-items-center">
              {o.icon}
            </span>
            <span className="leading-tight">
              <span className="block font-semibold">{o.label}</span>
              <span className="text-ink-soft hidden text-xs sm:block">
                {o.hint}
              </span>
            </span>
          </a>
        </li>
      ))}
      <li>
        <button
          type="button"
          onClick={() => void copy()}
          className={`${item} w-full`}
        >
          <span className="grid size-6 shrink-0 place-items-center">
            {copied ? (
              <Check className="text-bordeaux size-5" aria-hidden="true" />
            ) : (
              <Copy className="size-5" aria-hidden="true" />
            )}
          </span>
          <span className="leading-tight">
            <span className="block font-semibold">
              {copied ? "Link gekopieerd" : "Andere app"}
            </span>
            <span className="text-ink-soft hidden text-xs sm:block">
              {copied ? "Plak hem in je agenda-app" : "Kopieer de link"}
            </span>
          </span>
        </button>
      </li>
    </ul>
  );
}
