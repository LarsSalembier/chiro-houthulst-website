"use client";

import { useEffect, useRef, type RefObject } from "react";

/** Closes an open menu on Escape (focus back on its button) or a tap outside it. */
export function useDismiss({
  open,
  onClose,
  root,
  trigger,
}: {
  open: boolean;
  onClose: () => void;
  root?: RefObject<HTMLElement | null>;
  trigger?: RefObject<HTMLElement | null>;
}) {
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      close.current();
      trigger?.current?.focus();
    };
    const onPointer = (event: PointerEvent) => {
      if (root?.current && !root.current.contains(event.target as Node)) {
        close.current();
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open, root, trigger]);
}
