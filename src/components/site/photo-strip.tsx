"use client";

import { useCallback, useEffect, useState } from "react";
import { Photo } from "~/components/site/photo";
import useEmblaCarousel from "embla-carousel-react";
import { WheelGesturesPlugin } from "embla-carousel-wheel-gestures";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "~/lib/cn";

/**
 * Photos you swipe or drag through. It springs back when you pull past the
 * first or last photo, follows a trackpad swipe, and steps with the arrow
 * buttons or keys. No autoplay: people look at their own pace.
 */
export function PhotoStrip({
  photos,
  label,
}: {
  photos: { id: number; url: string; alt: string }[];
  label: string;
}) {
  const [viewport, api] = useEmblaCarousel(
    { align: "start", containScroll: "trimSnaps", skipSnaps: true },
    [WheelGesturesPlugin()],
  );
  const [state, setState] = useState({
    index: 0,
    count: 0,
    prev: false,
    next: false,
  });

  const sync = useCallback(() => {
    if (!api) return;
    setState({
      index: api.selectedScrollSnap(),
      count: api.scrollSnapList().length,
      prev: api.canScrollPrev(),
      next: api.canScrollNext(),
    });
  }, [api]);

  useEffect(() => {
    if (!api) return;
    const first = window.requestAnimationFrame(sync);
    api.on("select", sync).on("reInit", sync);
    return () => {
      window.cancelAnimationFrame(first);
      api.off("select", sync).off("reInit", sync);
    };
  }, [api, sync]);

  return (
    <div
      role="region"
      aria-roledescription="carrousel"
      aria-label={label}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") api?.scrollPrev();
        if (e.key === "ArrowRight") api?.scrollNext();
      }}
    >
      <div
        ref={viewport}
        className="-mx-5 cursor-grab touch-pan-y overflow-hidden px-5 active:cursor-grabbing sm:-mx-8 sm:px-8"
      >
        <ul className="-ml-4 flex">
          {photos.map((photo, index) => (
            <li
              key={photo.id}
              className="min-w-0 shrink-0 grow-0 basis-[82%] pl-4 sm:basis-1/2 lg:basis-1/3"
            >
              <Photo
                src={photo.url}
                alt={photo.alt}
                width={960}
                height={720}
                draggable={false}
                loading={index < 3 ? "eager" : "lazy"}
                sizes="(min-width: 1024px) 31vw, (min-width: 640px) 46vw, 82vw"
                className="aspect-[4/3] w-full rounded-2xl object-cover select-none"
              />
            </li>
          ))}
        </ul>
      </div>

      {state.count > 1 && (
        <div className="mt-5 flex items-center justify-between gap-4">
          <div className="flex gap-1.5" aria-hidden="true">
            {Array.from({ length: state.count }, (_, i) => (
              <span
                key={i}
                className={cn(
                  "h-1.5 rounded-full transition-[width,background-color] duration-300",
                  i === state.index ? "bg-ink w-6" : "bg-ink/20 w-1.5",
                )}
              />
            ))}
          </div>
          <div className="hidden gap-2 sm:flex">
            <StepButton
              label="Vorige foto's"
              disabled={!state.prev}
              onPress={() => api?.scrollPrev()}
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </StepButton>
            <StepButton
              label="Volgende foto's"
              disabled={!state.next}
              onPress={() => api?.scrollNext()}
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </StepButton>
          </div>
        </div>
      )}
    </div>
  );
}

function StepButton({
  label,
  disabled,
  onPress,
  children,
}: {
  label: string;
  disabled: boolean;
  onPress: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onPress}
      className="press border-ink/15 hover:border-ink/40 grid size-11 place-items-center rounded-full border transition-opacity disabled:pointer-events-none disabled:opacity-30"
    >
      {children}
    </button>
  );
}
