import { expect, test } from "@playwright/test";

/*
 * The server reads its database and sign-in from .env.local. To run the signed-in test, also set
 * E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD. It creates a temporary project and deletes it again,
 * so point MONGODB_URI at a local or throwaway database, never the live one.
 */
const email = process.env.E2E_ADMIN_EMAIL ?? "";
const password = process.env.E2E_ADMIN_PASSWORD ?? "";

test("admin pages require sign-in", async ({ page }) => {
  await page.goto("/admin/site");
  await expect(page).toHaveURL(/\/admin\/login/);
});

test("sign in, publish a case study, then delete it", async ({ page, isMobile }) => {
  test.skip(!email || !password || isMobile, "set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD to run");
  const title = `Zz browser test ${Date.now()}`;
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Case studies" })).toBeVisible();

  await page.getByLabel("Project title").fill(title);
  await page.getByRole("button", { name: "Create draft" }).click();
  await page.getByLabel("Summary").fill("Created by a browser test.");
  await page.getByRole("button", { name: "Add section" }).click();
  await page.getByLabel("Text (MDX)").fill("<script>alert(1)</script>");
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Fix the MDX");
  await page.getByLabel("Text (MDX)").fill("Hello **world**.");
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Published.");

  const slug = new URL(page.url()).pathname.split("/").pop();
  const view = await page.context().newPage();
  await view.goto(`/projects/${slug}`);
  await expect(view.getByRole("heading", { level: 1 })).toHaveText(title);
  await view.close();

  page.on("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Delete" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByText(title)).toHaveCount(0);
});
