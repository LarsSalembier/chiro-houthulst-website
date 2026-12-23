/**
 * Shapes stored in the events table's JSON columns and enums. Shared by the
 * schema, the server actions (validated with zod) and the forms.
 */

export type Gender = "boys" | "girls";

export type EventStatus = "confirmed" | "cancelled";

/** none: just come. optional: handy for us. required: no sign-up, no entry. */
export type EventRegistration = "none" | "optional" | "required";

/** One line of the price: "Toegang: gratis", "Per ploeg: € 50". */
export type EventPrice = {
  /** Empty for a single price. */
  label: string | null;
  amount: number;
  /** A line under the price: "Of neem je eigen koek en drank mee". */
  note?: string | null;
};

export type EventLink = {
  label: string;
  url: string;
};

/**
 * Repeats the first occurrence's time and length.
 * - weekly: on `weekdays` (0 = Sunday … 6 = Saturday) every `interval` weeks
 * - monthly: on the same nth weekday as the first date ("elke 2de zaterdag")
 * - daily: every `interval` days
 */
export type Recurrence = {
  freq: "daily" | "weekly" | "monthly";
  interval: number;
  weekdays?: number[];
  /** Last possible day, "YYYY-MM-DD" (Brussels); null repeats forever. */
  until: string | null;
};

/** Different hours for some groups on an event ("Keti's en Aspi's tot 18u"). */
export type GroupTimes = {
  ageGroupIds: number[];
  /** "HH:MM"; null keeps the event's own time. */
  startTime: string | null;
  endTime: string | null;
};

export type GroupLeader = {
  name: string;
  phone: string | null;
};
