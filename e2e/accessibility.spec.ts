import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/**
 * Every public page passes axe-core's WCAG 2.2 AA checks, on a wide and a
 * narrow screen. Automated checks find part of the problems; keyboard and
 * screen-reader behaviour still need a person (docs/ui-guidelines.md).
 */
const PAGES = [
  "/",
  "/kalender",
  "/kalender?weergave=lijst",
  "/kalender?weergave=week",
  "/afdelingen",
  "/afdelingen/ribbels",
  "/kalender/carnaval-2027-02-07",
  "/kalender/chirozondag-2026",
  "/tentverhuur",
  "/verzekeringen",
  "/privacyverklaring",
  "/cookie-policy",
  "/bestaat-niet",
  "/sign-in",
];

const VIEWPORTS = [
  { name: "desktop", width: 1280, height: 900 },
  { name: "mobile", width: 390, height: 844 },
];

for (const viewport of VIEWPORTS) {
  for (const path of PAGES) {
    test(`${path} is accessible (${viewport.name})`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.emulateMedia({ reducedMotion: "reduce" });
      // Clerk (sign-in) keeps connections open: wait for the page, then a beat.
      await page.goto(path, { waitUntil: "load" });
      await page.waitForTimeout(800);
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        // The dev overlay isn't part of the site.
        .exclude("nextjs-portal")
        .analyze();
      const summary = results.violations.map(
        (v) =>
          `${v.id} (${v.impact}): ${v.help}\n${v.nodes
            .slice(0, 5)
            .map(
              (n) =>
                `  - ${n.target.join(" ")}: ${n.failureSummary?.split("\n")[1] ?? ""}`,
            )
            .join("\n")}`,
      );
      expect(summary, summary.join("\n\n")).toEqual([]);
    });
  }
}
