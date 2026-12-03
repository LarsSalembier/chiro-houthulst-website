/** The calendar's views, shared by server pages (parsing the URL) and the client. */
export type CalendarView = "maand" | "week" | "lijst";

export const VIEW_LABELS: Record<CalendarView, string> = {
  maand: "Maand",
  week: "Week",
  lijst: "Lijst",
};

export function parseView(
  value: unknown,
  fallback: CalendarView,
): CalendarView {
  return value === "maand" || value === "week" || value === "lijst"
    ? value
    : fallback;
}
