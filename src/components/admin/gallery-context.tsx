"use client";

import { createContext, useContext, useState } from "react";
import type { GalleryItem } from "~/features/gallery/cover";

type GalleryState = {
  photos: GalleryItem[];
  add: (photo: GalleryItem) => void;
};

const GalleryContext = createContext<GalleryState>({
  photos: [],
  add: () => undefined,
});

/** The gallery, available to every photo field in beheer. */
export function GalleryProvider({
  initial,
  children,
}: {
  initial: GalleryItem[];
  children: React.ReactNode;
}) {
  const [photos, setPhotos] = useState(initial);
  return (
    <GalleryContext.Provider
      value={{ photos, add: (photo) => setPhotos((prev) => [...prev, photo]) }}
    >
      {children}
    </GalleryContext.Provider>
  );
}

export const useGallery = () => useContext(GalleryContext);
