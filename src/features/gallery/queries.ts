import "server-only";
import { rethrowIfUnavailable } from "~/server/db/errors";

import { asc } from "drizzle-orm";
import { cache } from "react";
import { cachedContent } from "~/server/cache";
import { db } from "~/server/db/db";
import { photos } from "~/server/db/schema";
import { DEFAULT_GALLERY, type GalleryItem } from "./cover";

const loadGallery = cachedContent("gallery", () =>
  db
    .select({
      id: photos.id,
      url: photos.url,
      alt: photos.alt,
      inStrip: photos.inStrip,
      asCover: photos.asCover,
    })
    .from(photos)
    .orderBy(asc(photos.order), asc(photos.id)),
);

/** The gallery in order; the built-in photos when it's empty or unreachable. */
export const getGallery = cache(async (): Promise<GalleryItem[]> => {
  try {
    const rows = await loadGallery();
    return rows.length > 0 ? rows : DEFAULT_GALLERY;
  } catch (error) {
    rethrowIfUnavailable(error, "the gallery");
    return DEFAULT_GALLERY;
  }
});
