import { defineConfig, devices } from "@playwright/test";

// Port 3100: 3000 is often taken by other local tools.
const port = 3100;
const ci = !!process.env.CI;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: ci,
  retries: ci ? 1 : 0,
  reporter: ci ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${port}`,
    trace: "on-first-retry",
    // WebGL for the 3D viewer in headless Chromium (software rendering).
    launchOptions: { args: ["--enable-unsafe-swiftshader"] },
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    {
      name: "phone",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 390, height: 844 },
      },
    },
  ],
  webServer: {
    // CI runs `npm run build` first and tests the production server.
    command: ci ? "npm run start" : "npm run dev",
    url: `http://localhost:${port}`,
    reuseExistingServer: !ci,
    // Pinned exchange rates so prices in tests do not depend on the ECB.
    env: { EXCHANGE_RATES_FIXTURE: "tests/fixtures/ecb-eurofxref-daily.xml" },
    timeout: 120_000,
  },
});
