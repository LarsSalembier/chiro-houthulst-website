/**
 * One way to show every event field, used by the calendar cards and the
 * detail page. Events have dates only (no times), in Brussels time.
 */

const TIME_ZONE = "Europe/Brussels";

const dayMonth = new Intl.DateTimeFormat("nl-BE", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: TIME_ZONE,
});
const dayMonthYear = new Intl.DateTimeFormat("nl-BE", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: TIME_ZONE,
});
const shortDay = new Intl.DateTimeFormat("nl-BE", {
  day: "numeric",
  timeZone: TIME_ZONE,
});
const shortMonth = new Intl.DateTimeFormat("nl-BE", {
  month: "short",
  timeZone: TIME_ZONE,
});
const euro = new Intl.NumberFormat("nl-BE", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

/** "Zaterdag 12 december", or "Vrijdag 8 – zondag 10 januari" for multi-day. */
export function formatEventDate(
  start: Date,
  end: Date | null,
  { withYear = false } = {},
) {
  const format = withYear ? dayMonthYear : dayMonth;
  return capitalize(
    end ? format.formatRange(start, end) : format.format(start),
  );
}

/** Day and short month for the date tile on a card. */
export function formatDateTile(start: Date) {
  return {
    day: shortDay.format(start),
    month: shortMonth.format(start).replace(".", ""),
  };
}

export function formatLocation(location: string | null) {
  return location?.trim() ? location : "Locatie volgt";
}

export function formatPrice(price: number | null) {
  if (price === null) return "Prijs volgt";
  if (price === 0) return "Gratis";
  return euro.format(price);
}

export function formatSignUp(canSignUp: boolean, deadline: Date | null) {
  if (!canSignUp) return "Niet nodig, kom gewoon langs.";
  if (deadline)
    return `Verplicht, ten laatste op ${dayMonthYear.format(deadline)}.`;
  return "Verplicht. Vraag het aan de leiding.";
}
