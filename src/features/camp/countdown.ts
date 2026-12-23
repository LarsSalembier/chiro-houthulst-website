import {
  brusselsDay,
  daysBetween,
  zonedInstant,
} from "~/features/calendar/time";

export type CampCountdown = {
  kind: "before" | "during";
  /** Departure. */
  start: Date;
  firstDay: string;
  lastDay: string;
  sleeps: number;
  now: number;
};

/**
 * "Keer slapen" as the countdown clock shows it: the whole days left. Only
 * the last evening, when the clock is under a day but departure is
 * tomorrow, there is still one night to sleep.
 */
export function sleepsUntil(start: Date, now: Date) {
  const days = Math.max(
    0,
    Math.floor((start.getTime() - now.getTime()) / 86_400_000),
  );
  return days === 0 && brusselsDay(now) < brusselsDay(start) ? 1 : days;
}

/**
 * Without a camp in the calendar we still count down: to 20 July, 8u, the
 * usual departure. Ten days, as camps go.
 */
export const DEFAULT_CAMP = {
  startMonthDay: "07-20",
  startTime: "08:00",
  endMonthDay: "07-30",
} as const;

/**
 * Where we stand before camp: the departure moment and how many nights are
 * left ("keer slapen"), matching the days on the clock.
 * Uses the camp in the calendar; otherwise DEFAULT_CAMP.
 */
/** The days of a yearly camp: this year's, or next year's once it's over. */
export function campDays(
  camp: { startMonthDay: string; endMonthDay: string },
  today: string,
) {
  const year = Number(today.slice(0, 4));
  const target = today > `${year}-${camp.endMonthDay}` ? year + 1 : year;
  return {
    firstDay: `${target}-${camp.startMonthDay}`,
    lastDay: `${target}-${camp.endMonthDay}`,
  };
}

export function campCountdown(
  camp:
    | { start: Date; end: Date }
    | { startMonthDay: string; startTime?: string; endMonthDay: string },
  now = new Date(),
): CampCountdown {
  const today = brusselsDay(now);
  let start: Date;
  let lastDay: string;
  if ("start" in camp) {
    start = camp.start;
    lastDay = brusselsDay(camp.end);
  } else {
    const days = campDays(camp, today);
    start = zonedInstant(days.firstDay, camp.startTime);
    lastDay = days.lastDay;
  }
  return {
    kind: now >= start && today <= lastDay ? "during" : "before",
    start,
    firstDay: brusselsDay(start),
    lastDay,
    sleeps: sleepsUntil(start, now),
    now: now.getTime(),
  };
}

/**
 * During camp: which day it is ("dag 4 van 11") and the nights left before
 * we're back. Past the last day it stays on the last day.
 */
export function campProgress(firstDay: string, lastDay: string, now: Date) {
  const total = daysBetween(firstDay, lastDay) + 1;
  const day = Math.min(total, daysBetween(firstDay, brusselsDay(now)) + 1);
  return { day, total, sleepsLeft: total - day };
}

/** The line under "We zijn op kamp!". */
export function campProgressLine({
  day,
  total,
  sleepsLeft,
}: ReturnType<typeof campProgress>) {
  const back =
    sleepsLeft === 0
      ? "Vandaag komen we terug."
      : sleepsLeft === 1
        ? "Nog één keer slapen en we zijn terug."
        : `Nog ${sleepsLeft} keer slapen en we zijn terug.`;
  return `Dag ${day} van ${total}. ${back}`;
}

/** The headline for the countdown, more excited as camp comes closer. */
export function sleepsHeadline(sleeps: number) {
  if (sleeps <= 0) return "Vandaag vertrekken we op kamp!";
  if (sleeps === 1) return "Nog één keer slapen: morgen vertrekken we op kamp!";
  if (sleeps <= 7)
    return `Nog maar ${sleeps} nachtjes, dan zijn we weg op kamp!`;
  if (sleeps <= 30) return `Nog ${sleeps} keer slapen. Het kamp komt eraan!`;
  if (sleeps <= 100) return `Nog ${sleeps} keer slapen tot het kamp.`;
  return `Nog ${sleeps} keer slapen en we vertrekken op kamp.`;
}
