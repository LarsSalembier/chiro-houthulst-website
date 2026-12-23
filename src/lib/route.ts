/**
 * Where a route goes, as you'd type it in a maps app: the street address,
 * or "Vrijetijdscampus Houthulst, 8650 Houthulst" when there's no street
 * (the postal code alone would lead to the town centre).
 */
export function routeDestination(place: {
  name: string;
  street?: string | null;
  postalCode?: string | null;
  city?: string | null;
}) {
  const cityLine = [place.postalCode, place.city].filter(Boolean).join(" ");
  return place.street?.trim()
    ? [place.street, cityLine].filter(Boolean).join(", ")
    : [place.name, cityLine].filter(Boolean).join(", ");
}
