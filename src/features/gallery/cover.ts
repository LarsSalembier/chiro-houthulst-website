import { photos as builtIn } from "~/content/site";

export type GalleryItem = {
  id: number;
  url: string;
  alt: string;
  inStrip: boolean;
  asCover: boolean;
};

/** Until someone fills the gallery, the site's own photos stand in. */
export const DEFAULT_GALLERY: GalleryItem[] = Object.values(builtIn).map(
  (p, i) => ({
    id: -(i + 1),
    url: p.src,
    alt: p.alt,
    inStrip: true,
    asCover: true,
  }),
);

/**
 * An event's cover: its own photo, else one from the gallery's cover photos
 * (always the same one for that event), or none when it asked for none.
 */
export function coverFor(
  event: { id: number; coverImageUrl: string | null; showCover: boolean },
  gallery: GalleryItem[],
) {
  if (!event.showCover) return null;
  if (event.coverImageUrl) return event.coverImageUrl;
  const covers = gallery.filter((p) => p.asCover);
  const list = covers.length > 0 ? covers : DEFAULT_GALLERY;
  return list[Math.abs(event.id) % list.length]!.url;
}
