import { photos } from "~/content/site";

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
