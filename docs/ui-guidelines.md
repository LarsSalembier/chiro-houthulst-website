# UI guidelines

Rules for building and reviewing UI in this project. Each rule says why it matters; where this repo already has a helper for it, the helper is named.

## Content

- **Say it once.** Don't repeat a fact (times, prices, ages) across the hero, a facts strip and a card on the same page. Pick the one place it belongs.
- **No eyebrow tags above titles.** A small uppercase label above a heading usually repeats the heading or the logo. Let the heading stand alone.
- **Copy lives in one place.** Public text and photos go in `src/content/site.ts`, not inline in components.

## Layout and loading

- **Reserve space for images.** Give every image a known aspect ratio (`width`/`height` on `next/image`, or an `aspect-*` container with `fill`) so nothing jumps when it loads.
- **Mind the sticky header.** Anchor targets must not end up under it. Here, `scroll-padding-top` on `html` handles every anchor at once; use `scroll-margin-top` for one-off targets.
- **Send the theme before paint.** Colour scheme and theme colour belong in the initial HTML (`viewport` export in the root layout), never applied by client JavaScript, so there's no flash.
- **Add a share preview.** Every public site needs an Open Graph image (`src/app/opengraph-image.tsx`).

## Touch and input

- **44px tap targets.** Small icons and text links get a 44×44px hit area (`size-11`, `min-h-11`, or negative margin plus padding to grow the area without moving the layout).
- **No hover on touchscreens.** Fingers can't hover. Tailwind 4's `hover:` already only applies on devices that can hover; don't put essential information behind hover.
- **Enter submits.** Inputs belong inside a `<form>` with a submit button, so Enter works without extra code.
- **Validate on blur, not while typing.** Don't show an error while someone is still typing; check when they leave the field or submit.

## Errors and feedback

- **No endless spinners.** Every request that can fail gets an error state with a retry button. Here: `settle()` (`src/lib/settle.ts`) plus `<LoadError>` for server-rendered sections, `errorToast()` (`src/lib/error-toast.ts`) for failed mutations, and `src/app/error.tsx` for whole routes.
- **Don't hide failures as empty states.** A failed load must not render as "nothing here".
- **Toasts pause while hovered**, so people can finish reading. HeroUI's toasts already do this.

## Motion

Utilities in `src/styles/globals.css`: `press`, `rise` (stagger with `--rise-delay`), and the `--ease-out` / `--ease-in-out` curves.

**Timing and easing**

- **Keep it fast:** under 300ms.
- **Ease-out for enter and exit.** At the same duration it feels faster than ease-in.
- **Ease-in-out for things that move** from A to B, the way a car accelerates and brakes.
- **Use custom curves** instead of the browser defaults; they feel more energetic.

**When not to animate**

- **Never animate from `scale(0)`.** Start from about 0.9–0.97 plus opacity, otherwise the element comes from nowhere.
- **Don't animate key presses** or text input; it makes typing feel delayed.
- **Don't animate frequent UI** (things used many times a minute); it gets annoying fast.
- **Don't animate the next tooltip.** Once one tooltip has waited and opened, neighbouring ones open instantly.

**Interactions**

- **Buttons press to 0.97** (`press`), so they feel responsive.
- **Hover the parent, move the child.** Put `group` on the link or card and move the icon with `group-hover:`. Moving the hovered element itself makes the hover flicker.
- **Origin-aware popovers.** A popover grows from the element that opened it.

**Choreography**

- **Chain related elements with a stagger** (about 30–60ms apart).
- **Swap icons in place.** Stack both icons in the same box and cross-fade them; otherwise the icon jumps.
- **Blur between icons.** A short blur during the cross-fade hides the moment both are visible.
- **Move along arcs**, not straight lines, when something travels across the screen; real things move that way.
- **Scale and shadow mid-air.** A dragged or flying element grows slightly and casts a bigger shadow, which makes it feel lifted.
- **Roll numbers, don't swap them.** Animate a changing count digit by digit.

**Performance and accessibility**

- **Fix shaky animations** with `will-change: transform` on the moving element (only there, not everywhere).
- **Respect reduced motion.** `prefers-reduced-motion: reduce` turns animations off globally here; keep it that way.
