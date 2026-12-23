# UI guidelines

Rules for building and reviewing UI in this project. Each rule says why it matters; where this repo already has a helper or token for it, it is named. Also read [unslop.md](./unslop.md): the patterns that make a site look AI-generated.

## Content

- **Say it once.** Don't repeat a fact (times, prices, ages) across the hero, a facts strip and a card on the same page. Pick the one place it belongs.
- **No eyebrow tags above titles.** A small uppercase label above a heading usually repeats the heading or the logo. Let the heading stand alone.
- **Sentence case, not Title Case**, for headings, labels and buttons ("Nieuw evenement", not "Nieuw Evenement").
- **Buttons say what they do.** "Evenement opslaan", not "Submit", "OK" or "Bijwerken".
- **Show data the same way every time.** Every item of a kind shows the same fields in the same order; a missing value gets a clear fallback ("Locatie volgt", "Prijs volgt") instead of disappearing. Here: `src/features/calendar/format.ts`.
- **Links to other websites look external:** a small ↗ and "(opent in een nieuw tabblad)" for screen readers (`ExternalLink`, `ButtonLink` does it automatically).
- **Every empty state has a CTA.** "Nothing here yet" is a dead end; add the button that fixes it ("Eerste tent toevoegen", "Volg ons op Facebook").
- **Copy lives in one place.** Public text and photos go in `src/content/site.ts`, not inline in components.

## Typography

- **Left-align long text.** Only centre a line or two; centred paragraphs are hard to read.
- **Keep body text regular.** If everything is bold, nothing stands out. Bold is for headings, key values and buttons.
- **Headlines get a tighter line height than body text** (about 1.1–1.25; set globally for `h1`–`h4`, add `leading-tight` where a `text-*` size overrides it).
- **More space above a heading than below it**, so the heading belongs to what follows.
- **Stacked text: the gap equals the smaller text's height.** A 14px label above a value sits about 14px of visible whitespace away from it.
- **Align mixed text sizes on the baseline**, not the centre (`items-baseline`).

## Colour

Tokens live in `src/styles/globals.css`, in OKLCH.

- **Same hue across every shade of a colour.** Only lightness and chroma change (bordeaux is always hue 7, the greys and `paper` backgrounds hue 265).
- **Tint greys slightly blue.** Pure grey looks dull (`ink` and `ink-soft` sit at hue 265).
- **On coloured backgrounds, tint the text** toward the background (`text-bordeaux-soft` on bordeaux) instead of using black or pure white.
- **In dark mode, tone down brand colours.** Saturated brand colours glare on dark backgrounds; lower their chroma and lightness.

## Layout and surfaces

- **More padding on the sides than on the top** (`px-7 py-6`, not `p-7`).
- **Layer a few small shadows instead of one big one.** One large blur looks fake (`shadow-photo`, `shadow-badge`).
- **Right-align numbers in tables** so the digits line up.
- **Reserve space for images.** Give every image a known aspect ratio (`width`/`height` on `next/image`, or an `aspect-*` container with `fill`) so nothing jumps when it loads.
- **Mind the sticky header.** Anchor targets must not end up under it. Here, `scroll-padding-top` on `html` handles every anchor at once; use `scroll-margin-top` for one-off targets.
- **Send the theme before paint.** Colour scheme and theme colour belong in the initial HTML (`viewport` export in the root layout), never applied by client JavaScript, so there's no flash.
- **Add a share preview.** Every public site needs an Open Graph image (`src/app/opengraph-image.tsx`).

## Buttons

- **Button text is about half the button's height** (line height half the height: `ButtonLink` sizes `md` 48px, `lg` 56px, `xl` 64px).
- **On landing pages, make the main CTA much bigger than feels normal** (`size="xl"` in the hero).
- **Keep delete far away from save.** In this repo, delete lives in the edit dialog, on the far left of the footer; save is on the far right.
- **Buttons press to 0.97** (`press`), so they feel responsive.

## Touch and forms

- **44px tap targets.** Small icons and text links get a 44×44px hit area (`size-11`, `min-h-11`, or negative margin plus padding to grow the area without moving the layout).
- **No hover on touchscreens.** Fingers can't hover. Tailwind 4's `hover:` already only applies on devices that can hover; don't put essential information behind hover.
- **Labels sit above fields.** Placeholders disappear as soon as you type, so they can't be the label.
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

- **Hover the parent, move the child.** Put `group` on the link or card and change the child with `group-hover:`. Moving the hovered element itself makes the hover flicker.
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
