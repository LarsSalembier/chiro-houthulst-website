"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { cn } from "~/lib/cn";

/**
 * `next/image` for the public site. While a photo loads it shows a calm tint
 * in its own shape instead of an empty frame that paints in bit by bit; once
 * loaded, the photo fades in and the tint goes (so transparent badges stay
 * transparent). A photo that can't load (the photo service down) keeps the
 * tint instead of a broken-image icon. Styles: `.photo` in globals.css.
 */
export function Photo({
  className,
  onLoad,
  onError,
  alt,
  ...props
}: ImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <Image
      {...props}
      alt={alt}
      data-loaded={loaded || undefined}
      data-failed={failed || undefined}
      onLoad={(event) => {
        setLoaded(true);
        onLoad?.(event);
      }}
      onError={(event) => {
        setFailed(true);
        onError?.(event);
      }}
      className={cn("photo", className)}
    />
  );
}
