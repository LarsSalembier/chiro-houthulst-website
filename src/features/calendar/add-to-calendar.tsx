"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CalendarPlus, Check, Copy, Download } from "lucide-react";
import { siApple, siGooglecalendar } from "simple-icons";
import { cn } from "~/lib/cn";

/**
 * "Zet in je agenda" for one activity, and "De kalender in je eigen agenda"
 * to subscribe to the whole calendar, with each calendar app's logo so it's
 * clear what happens: the calendar shows up in that app and keeps itself
 * up to date.
 */

type EventTarget = {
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

type Option = {
  label: string;
  hint: string;
  href: string;
  icon: React.ReactNode;
  /** Opens a website (new tab) rather than an app or a file. */
  external?: boolean;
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

const appleIcon = <Brand path={siApple.path} color="currentColor" />;
const googleIcon = <Brand path={siGooglecalendar.path} color="#4285F4" />;

function eventOptions(e: EventTarget): Option[] {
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

  return [
    {
      label: "Apple Agenda",
      hint: "iPhone, iPad en Mac",
      href: e.icsHref,
      icon: appleIcon,
    },
    {
      label: "Google Agenda",
      hint: "Android en browser",
      href: google.toString(),
      icon: googleIcon,
      external: true,
    },
    {
      label: "Outlook",
      hint: "Outlook.com en Hotmail",
      href: outlook.toString(),
      icon: <OutlookMark />,
      external: true,
    },
    {
      label: "Andere agenda",
      hint: "Download het bestand",
      href: e.icsHref,
      icon: <Download className="size-5" aria-hidden="true" />,
    },
  ];
}

/** Subscribe links: the calendar appears in the app and keeps itself up to date. */
function feedOptions(name: string, feedUrl: string) {
  const webcal = feedUrl.replace(/^https?:/, "webcal:");
  const addFromWeb = (host: string) => {
    const url = new URL(`https://${host}/calendar/0/addfromweb`);
    url.searchParams.set("url", feedUrl);
    url.searchParams.set("name", name);
    return url.toString();
  };
  const google = `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcal)}`;
  const main: Option[] = [
    {
      label: "Apple Agenda",
      hint: "iPhone, iPad en Mac",
      href: webcal,
      icon: appleIcon,
    },
    {
      label: "Google Agenda",
      hint: "Android en browser",
      href: google,
      icon: googleIcon,
      external: true,
    },
    {
      label: "Outlook",
      hint: "Outlook.com en Hotmail",
      href: addFromWeb("outlook.live.com"),
      icon: <OutlookMark />,
      external: true,
    },
  ];
  return main;
}

/** Closes on a tap outside or Escape. */
function useMenu() {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  return { open, setOpen, root, id };
}

const menuPanel =
  "menu-pop bg-paper border-ink/10 absolute z-30 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-2xl border p-1.5 shadow-[0_1px_2px_rgb(0_0_0/0.06),0_8px_24px_rgb(0_0_0/0.1)]";
const menuRow =
  "hover:bg-ink/[0.05] flex min-h-12 w-full items-center gap-3 rounded-xl px-3 py-2 text-left";

function Row({
  icon,
  label,
  hint,
  tile = false,
}: {
  icon: React.ReactNode;
  label: string;
  hint: string;
  /** In the tiles the hint shows only where there's room for it. */
  tile?: boolean;
}) {
  return (
    <>
      <span className="grid size-6 shrink-0 place-items-center">{icon}</span>
      <span className="leading-tight">
        <span className={cn("block", tile ? "font-semibold" : "font-medium")}>
          {label}
        </span>
        <span
          className={cn(
            "text-ink-soft text-xs",
            tile ? "hidden sm:block" : "block",
          )}
        >
          {hint}
        </span>
      </span>
    </>
  );
}

function OptionLink({
  option,
  className,
  onClick,
  tile,
}: {
  option: Option;
  className: string;
  onClick?: () => void;
  tile?: boolean;
}) {
  return (
    <a
      href={option.href}
      {...(option.external
        ? { target: "_blank", rel: "noopener noreferrer" }
        : {})}
      onClick={onClick}
      className={className}
    >
      <Row
        icon={option.icon}
        label={option.label}
        hint={option.hint}
        tile={tile}
      />
      {option.external && (
        <span className="sr-only"> (opent in een nieuw tabblad)</span>
      )}
    </a>
  );
}

/** "Zet in je agenda" for one activity. */
export function AddToCalendar({
  target,
  label = "Zet in je agenda",
  className,
}: {
  target: EventTarget;
  label?: string;
  className?: string;
}) {
  const { open, setOpen, root, id } = useMenu();
  return (
    <div ref={root} className={cn("relative", className)}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className="press border-ink/15 hover:border-ink/40 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border px-6 font-semibold"
      >
        <CalendarPlus className="size-5" aria-hidden="true" />
        {label}
      </button>
      {open && (
        <div
          id={id}
          className={cn(menuPanel, "right-0 left-0 origin-top sm:left-auto")}
        >
          <ul>
            {eventOptions(target).map((option) => (
              <li key={option.label}>
                <OptionLink
                  option={option}
                  className={menuRow}
                  onClick={() => setOpen(false)}
                />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/** Subscribe in one tap, or copy the link for any other calendar app. */
export function SubscribeOptions({
  name,
  feedUrl,
}: {
  name: string;
  /** https URL of the .ics feed. */
  feedUrl: string;
}) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(feedUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };
  const tile =
    "press border-ink/15 hover:border-ink/40 flex min-h-14 w-full items-center gap-3 rounded-2xl border px-4 py-2 text-left";

  return (
    <ul className="grid grid-cols-2 gap-2 lg:grid-cols-4">
      {feedOptions(name, feedUrl).map((option) => (
        <li key={option.label}>
          <OptionLink option={option} className={tile} tile />
        </li>
      ))}
      <li>
        <button type="button" onClick={() => void copy()} className={tile}>
          <Row
            icon={
              copied ? (
                <Check className="text-bordeaux size-5" aria-hidden="true" />
              ) : (
                <Copy className="size-5" aria-hidden="true" />
              )
            }
            label={copied ? "Link gekopieerd" : "Andere app"}
            hint={copied ? "Plak hem in je agenda-app" : "Kopieer de link"}
            tile
          />
        </button>
      </li>
    </ul>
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
