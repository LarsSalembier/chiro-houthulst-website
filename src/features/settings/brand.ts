/** Bordeaux, from the leiding's Chiro sweaters. */
export const BRAND_COLOR = "#7a1e3a";

const HEX = /^#[0-9a-f]{6}$/i;

/**
 * The CSS that puts the chosen colour in place of the bordeaux: the deep
 * shade (hover) and the soft tint (text on the colour) follow from it.
 * Only a validated hex ever reaches the stylesheet.
 */
/** The CSS variables for a colour: the deep shade and soft tint follow. */
export function brandVars(color: string): Record<string, string> {
  const c = HEX.test(color) ? color : BRAND_COLOR;
  return {
    "--color-bordeaux": c,
    "--color-bordeaux-deep": `color-mix(in oklch,${c} 80%,black)`,
    "--color-bordeaux-soft": `color-mix(in oklch,${c} 10%,white)`,
  };
}

/**
 * The CSS that puts the chosen colour in place of the bordeaux. Only a
 * validated hex ever reaches the stylesheet.
 */
export function brandStyle(color: string) {
  const vars = Object.entries(brandVars(color))
    .map(([name, value]) => `${name}:${value}`)
    .join(";");
  return `:root{${vars}}`;
}

/**
 * While choosing: show a colour on the whole page at once (browser only).
 * Returns the undo, which falls back to the saved colour.
 */
export function previewBrandColor(color: string) {
  const root = document.documentElement.style;
  const vars = brandVars(color);
  for (const [name, value] of Object.entries(vars))
    root.setProperty(name, value);
  return () => {
    for (const name of Object.keys(vars)) root.removeProperty(name);
  };
}

/** WCAG contrast of white text on the colour (4.5 is enough for text). */
export function contrastWithWhite(color: string) {
  if (!HEX.test(color)) return 21;
  const channel = (i: number) => {
    const v = parseInt(color.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const luminance =
    0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
  return 1.05 / (luminance + 0.05);
}
