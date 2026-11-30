import { expect, test } from "@playwright/test";

test("home page renders", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle(/Chiro/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("medical certificate download on /verzekeringen resolves", async ({
  page,
  request,
}) => {
  await page.goto("/verzekeringen");
  const link = page.getByRole("link", { name: /geneeskundig getuigschrift/i });
  const href = await link.getAttribute("href");
  expect(href).toBeTruthy();

  const pdf = await request.get(href!);
  expect(pdf.status()).toBe(200);
  expect(pdf.headers()["content-type"]).toContain("application/pdf");
});

test("admin area redirects signed-out visitors to sign-in", async ({
  page,
}) => {
  await page.goto("/beheer");
  await expect(page).toHaveURL(/\/sign-in/);
});
