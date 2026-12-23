import type { Occurrence } from "~/features/calendar/occurrences";
import type { SiteSettings, HomeAddress } from "~/features/settings/schema";
import { SITE_URL } from "./site";

/**
 * schema.org data for search engines: who we are, and each activity as an
 * event. Only facts that are on the page too; nothing to game rankings.
 */

const ORGANIZER = {
  "@type": "Organization",
  name: "Chiro Sint-Jan Houthulst",
  url: SITE_URL,
};

const postalAddress = (place: {
  street?: string | null;
  postalCode?: string | null;
  city?: string | null;
}) => ({
  "@type": "PostalAddress",
  ...(place.street && { streetAddress: place.street }),
  ...(place.postalCode && { postalCode: place.postalCode }),
  ...(place.city && { addressLocality: place.city }),
  addressCountry: "BE",
});

/** The Chiro itself, for the homepage. */
export function organizationData(
  settings: Pick<
    SiteSettings,
    "email" | "phone" | "facebookUrl" | "instagramUrl"
  > & { home: HomeAddress | null },
) {
  const sameAs = [settings.facebookUrl, settings.instagramUrl].filter(Boolean);
  return {
    "@context": "https://schema.org",
    ...ORGANIZER,
    alternateName: "Chiro Houthulst",
    logo: `${SITE_URL}/icon.png`,
    ...(settings.email && { email: settings.email }),
    ...(settings.phone && { telephone: settings.phone }),
    ...(settings.home && { address: postalAddress(settings.home) }),
    ...(sameAs.length > 0 && { sameAs }),
    parentOrganization: {
      "@type": "Organization",
      name: "Chirojeugd Vlaanderen",
      url: "https://www.chiro.be",
    },
  };
}

/**
 * The site itself, so Google shows our name above results instead of the
 * domain.
 */
export function websiteData() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Chiro Sint-Jan Houthulst",
    alternateName: ["Chiro Houthulst", "Chirohouthulst"],
    url: SITE_URL,
    inLanguage: "nl-BE",
  };
}

/** "Kalender › Carnaval" above a result, for the pages under a section. */
export function breadcrumbData(trail: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

/**
 * One activity (not a series: that's every Sunday, not one event). Null
 * without an address: search engines need to know where an event is.
 */
export function eventData(o: Occurrence, image: string | null) {
  const saved = o.event.savedLocation;
  const prices = o.event.prices;
  if (!o.place || !saved) return null;
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: o.title,
    ...(o.event.description && { description: o.event.description }),
    url: `${SITE_URL}${o.href}`,
    startDate: o.allDay ? o.firstDay : o.start.toISOString(),
    ...(o.allDay
      ? { endDate: o.lastDay }
      : o.end && { endDate: o.end.toISOString() }),
    eventStatus: o.cancelled
      ? "https://schema.org/EventCancelled"
      : "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: o.place.name,
      address: postalAddress(saved),
    },
    ...(image && { image: [image] }),
    organizer: ORGANIZER,
    ...(prices.length > 0 && {
      isAccessibleForFree: prices.every((p) => p.amount === 0),
      offers: prices.map((p) => ({
        "@type": "Offer",
        ...(p.label && { name: p.label }),
        price: p.amount,
        priceCurrency: "EUR",
        url: `${SITE_URL}${o.href}`,
      })),
    }),
  };
}
