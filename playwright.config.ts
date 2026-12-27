import { defineConfig, devices } from "@playwright/test";

/* Browser tests run against a production build on their own port. */
export default defineConfig({
  testDir: "tests/e2e",
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL: "http://localhost:3100" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
  webServer: { command: "bunx next build && bunx next start -p 3100", url: "http://localhost:3100", timeout: 240_000 },
});
