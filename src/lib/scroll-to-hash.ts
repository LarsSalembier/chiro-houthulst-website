/**
 * Scrolls to a section on this page so you see it travel there: an
 * ease-in-out over 600–1100 ms depending on the distance (the browser's own
 * smooth scroll crosses a long page in a blink, and Safari often jumps).
 * Instant with reduced motion. Returns false when there's no such section,
 * so the link can navigate normally.
 */
export function scrollToHash(hash: string) {
  const target = document.getElementById(decodeURIComponent(hash.slice(1)));
  if (!target) return false;

  const offset = parseFloat(
    getComputedStyle(document.documentElement).scrollPaddingTop || "0",
  );
  const from = window.scrollY;
  const to = Math.max(
    0,
    Math.min(
      target.getBoundingClientRect().top + from - (offset || 0),
      document.documentElement.scrollHeight - window.innerHeight,
    ),
  );
  history.pushState(null, "", hash);

  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const distance = to - from;
  if (calm || Math.abs(distance) < 2) {
    window.scrollTo({ top: to, behavior: "instant" });
    return true;
  }

  const duration = Math.min(1100, Math.max(600, Math.abs(distance) * 0.35));
  const start = performance.now();
  // The browser's own smooth scrolling would fight the animation.
  const html = document.documentElement;
  const previous = html.style.scrollBehavior;
  html.style.scrollBehavior = "auto";
  const easeInOut = (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  // Stop when the visitor scrolls themselves.
  let cancelled = false;
  const cancel = () => (cancelled = true);
  window.addEventListener("wheel", cancel, { once: true, passive: true });
  window.addEventListener("touchstart", cancel, { once: true, passive: true });

  const step = (now: number) => {
    const t = Math.min(1, (now - start) / duration);
    if (!cancelled) window.scrollTo(0, from + distance * easeInOut(t));
    if (t < 1 && !cancelled) {
      requestAnimationFrame(step);
    } else {
      html.style.scrollBehavior = previous;
      window.removeEventListener("wheel", cancel);
      window.removeEventListener("touchstart", cancel);
    }
  };
  requestAnimationFrame(step);
  return true;
}
