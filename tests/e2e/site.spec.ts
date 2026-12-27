import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("shows the three blocks without errors or sideways scrolling", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator("main section")).toHaveCount(3);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test("theme switch changes and remembers the theme", async ({ page }) => {
  const theme = () => page.evaluate(() => document.documentElement.dataset.theme);
  const before = await theme();
  await page.getByRole("button", { name: "Switch between light and dark" }).click();
  await expect.poll(theme).not.toBe(before);
  const after = await theme();
  await page.reload();
  expect(await theme()).toBe(after);
});

test("navigation reaches the contact block", async ({ page, isMobile }) => {
  if (isMobile) await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("link", { name: "Contact", exact: true }).first().click();
  await expect(page.locator("#contact")).toBeInViewport();
});

test("the character field lights up under the pointer and dies out", async ({ page, isMobile }) => {
  test.skip(isMobile, "pointer effect");
  const blue = () =>
    page.locator("#contact canvas").evaluate((c: HTMLCanvasElement) => {
      const data = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
      let count = 0;
      for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 80 && data[i + 2] - data[i] > 60) count++;
      return count;
    });
  await page.locator("#contact").scrollIntoViewIfNeeded();
  const box = (await page.locator("#contact").boundingBox())!;
  await expect
    .poll(async () => {
      await page.mouse.move(box.x + 40, box.y + 60);
      await page.mouse.move(box.x + 400, box.y + 90, { steps: 8 });
      return blue();
    })
    .toBeGreaterThan(100);
  await expect.poll(blue, { timeout: 4000 }).toBe(0);
});

test("search and sharing files are served", async ({ request }) => {
  for (const path of ["/sitemap.xml", "/robots.txt", "/llms.txt", "/opengraph-image"]) expect((await request.get(path)).status(), path).toBe(200);
  expect((await request.get("/projects/nothing-here")).status()).toBe(404);
});
