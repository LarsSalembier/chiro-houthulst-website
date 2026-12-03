import { photos } from "~/content/site";

/** What can be rented. Only tents for now; the rest is ready for later. */
export type RentalCategory = "tent" | "materiaal" | "andere";

export const CATEGORY_LABELS: Record<
  RentalCategory,
  { one: string; many: string }
> = {
  tent: { one: "Tent", many: "Tenten" },
  materiaal: { one: "Materiaal", many: "Materiaal" },
  andere: { one: "Andere", many: "Andere" },
};

/**
 * What the rentals are called on the site: "Onze tenten huren" while we only rent
 * tents, "Verhuur" once there's more.
 */
export function rentalTitle(categories: RentalCategory[]) {
  const kinds = new Set(categories);
  return kinds.size <= 1 && (kinds.has("tent") || kinds.size === 0)
    ? "Onze tenten huren"
    : "Verhuur";
}

const amount = (n: number) =>
  new Intl.NumberFormat("nl-BE", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })
    .format(n)
    .replace(/[\u00a0\u202f]/g, " ");

/** The facts under a rental item, in a fixed order. */
export function rentalFacts(item: {
  price: number;
  priceUnit: string | null;
  deposit: number | null;
  size: string | null;
  capacity: number | null;
}) {
  return [
    {
      label: "Prijs",
      value: `${amount(item.price)}${item.priceUnit ? ` ${item.priceUnit}` : ""}`,
    },
    item.size ? { label: "Afmetingen", value: item.size } : null,
    item.capacity
      ? { label: "Plaats voor", value: `${item.capacity} personen` }
      : null,
    item.deposit ? { label: "Waarborg", value: amount(item.deposit) } : null,
  ].filter((f): f is { label: string; value: string } => f !== null);
}

/**
 * One way to show every tent field, on the overview and the detail page.
 * Missing values get a fallback instead of disappearing.
 */

const euro = new Intl.NumberFormat("nl-BE", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function formatTentPrice(price: number) {
  // Same spacing on server and browser (ICU versions differ).
  return euro.format(price).replace(/[\u00a0\u202f]/g, " ");
}

export function formatTentDescription(description: string | null) {
  return description?.trim()
    ? description
    : "Vraag de hoofdleiding naar de afmetingen en wat er bij de tent hoort.";
}

/** Tents without their own photo use our general tent photo. */
export function tentPhoto(imageUrl: string | null) {
  return imageUrl ?? photos.tent.src;
}
