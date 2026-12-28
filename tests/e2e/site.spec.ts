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

test("a tap outside closes the menu", async ({ page, isMobile }) => {
  test.skip(!isMobile, "the menu is for narrow screens");
  const button = page.getByRole("button", { name: "Menu" });
  await button.click();
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await page.mouse.click(20, 600);
  await expect(button).toHaveAttribute("aria-expanded", "false");
});

test("the back to top arrow appears a quarter of the way down", async ({ page }) => {
  const arrow = page.getByRole("link", { name: "Back to top" });
  await expect(arrow).toBeHidden();
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await expect(arrow).toBeVisible();
  await arrow.click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(arrow).toBeHidden();
});

test("the menu button stays on screen with large text", async ({ page, isMobile }) => {
  test.skip(!isMobile, "the menu is for narrow screens");
  await page.addStyleTag({ content: "html { font-size: 200% !important }" });
  await expect(page.getByRole("button", { name: "Menu" })).toBeInViewport({ ratio: 1 });
});

test("browser colours follow the chosen theme", async ({ page }) => {
  await page.getByRole("button", { name: "Switch between light and dark" }).click();
  await expect
    .poll(() =>
      page.evaluate(() => {
        const dark = document.documentElement.dataset.theme === "dark";
        const meta = (name: string) => [...document.querySelectorAll<HTMLMetaElement>(`meta[name="${name}"]`)].map((m) => m.content);
        return meta("theme-color").every((c) => c === (dark ? "#0a0a0a" : "#ffffff")) && meta("color-scheme")[0] === (dark ? "dark" : "light");
      }),
    )
    .toBe(true);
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

test("only the scripts from the build may run inline", async ({ page }) => {
  await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveAttribute("content", /sha256-/);
  const ran = await page.evaluate(() => {
    const script = document.createElement("script");
    script.textContent = "window.injected = true";
    document.head.append(script);
    return "injected" in window;
  });
  expect(ran).toBe(false);
});

test("the name in the header goes back to the top", async ({ page }) => {
  await page.evaluate(() => window.scrollTo({ top: 900, behavior: "instant" }));
  await page.locator("header").getByRole("link", { name: /Sai Teja/ }).click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test("search and sharing files are served", async ({ request }) => {
  for (const path of ["/sitemap.xml", "/robots.txt", "/llms.txt", "/opengraph-image"]) expect((await request.get(path)).status(), path).toBe(200);
  for (const path of ["/admin", "/projects/nothing-here"]) expect((await request.get(path)).status(), path).toBe(404);
});
