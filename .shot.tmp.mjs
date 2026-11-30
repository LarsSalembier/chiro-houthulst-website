import { chromium } from "@playwright/test";
const [out, base, ...paths] = process.argv.slice(2);
const b = await chromium.launch();
for (const [name, vp] of [
  ["desktop", { width: 1440, height: 900 }],
  ["mobile", { width: 390, height: 844 }],
]) {
  const p = await b.newPage({ viewport: vp });
  for (const path of paths) {
    await p.goto(base + path, { waitUntil: "networkidle" });
    await p.waitForTimeout(800);
    await p.screenshot({
      path: `${out}/new-${name}${path.replace(/\//g, "_")}.png`,
      fullPage: true,
    });
  }
}
await b.close();
