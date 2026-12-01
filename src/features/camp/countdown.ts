import { site } from "~/content/site";
import { brusselsDay } from "~/features/calendar/format";

export type CampCountdown =
  | { kind: "before"; start: Date; days: number; now: number }
  | { kind: "during" };

const DAY_MS = 24 * 60 * 60 * 1000;

const offsetFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: "Europe/Brussels",
  timeZoneName: "shortOffset",
});

/** The UTC instant of midnight in Brussels on a given calendar day. */
function brusselsMidnight(year: number, month: number, day: number) {
  const utcMidnight = Date.UTC(year, month - 1, day);
  const offset =
    offsetFormat
      .formatToParts(new Date(utcMidnight))
      .find((part) => part.type === "timeZoneName")?.value ?? "GMT";
  const hours = Number(offset.replace("GMT", "") || "0");
  return new Date(utcMidnight - hours * 60 * 60 * 1000);
}

/**
 * The next camp start (midnight Brussels time), or "during" while camp is on.
 * Camp has the same dates every year, so this needs no updates.
 */
export function campCountdown(now = new Date()): CampCountdown {
  const today = brusselsDay(now); // "YYYY-MM-DD"
  const year = Number(today.slice(0, 4));
  const { start, end } = site.camp;

  if (today >= `${year}-${start}` && today <= `${year}-${end}`) {
    return { kind: "during" };
  }

  const targetYear = today > `${year}-${end}` ? year + 1 : year;
  const [month, day] = start.split("-").map(Number) as [number, number];
  const todayUtc = Date.UTC(
    year,
    Number(today.slice(5, 7)) - 1,
    Number(today.slice(8, 10)),
  );
  return {
    kind: "before",
    now: now.getTime(),
    start: brusselsMidnight(targetYear, month, day),
    days: Math.round(
      (Date.UTC(targetYear, month - 1, day) - todayUtc) / DAY_MS,
    ),
  };
}
