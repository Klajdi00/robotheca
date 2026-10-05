import { defineConfig, devices } from "@playwright/test";

// Port 3100: 3000 is often taken by other local tools.
const port = 3100;
const ci = !!process.env.CI;
// The import tests publish robots: they run alone, after the others.
const importTests = /import\.spec\.ts/;
// The website and the worker run with the same settings.
const testEnv = {
  // Pinned exchange rates so prices in tests do not depend on the ECB.
  EXCHANGE_RATES_FIXTURE: "tests/fixtures/ecb-eurofxref-daily.xml",
  // GitHub and the LLM replaced by tests/fixtures (never real calls).
  ROBOTHECA_TEST_MODE: "1",
  // The "admin" person of the GitHub fixtures.
  ADMIN_GITHUB_IDS: "9999",
  // Google sign-in is offered (tests sign in with test sessions: Google is
  // never contacted).
  GOOGLE_CLIENT_ID: "test-not-used",
  GOOGLE_CLIENT_SECRET: "test-not-used",
};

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
    {
      name: "desktop",
      testIgnore: importTests,
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "phone",
      testIgnore: importTests,
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 390, height: 844 },
      },
    },
    {
      name: "import",
      testMatch: importTests,
      dependencies: ["desktop", "phone"],
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: [
    {
      // CI runs `npm run build` first and tests the production server.
      command: ci ? "npm run start" : "npm run dev:web",
      url: `http://localhost:${port}`,
      reuseExistingServer: !ci,
      env: testEnv,
      timeout: 120_000,
    },
    {
      // The worker reads and publishes imports (docs/SECURITY.md §1.3).
      command: "npm run worker",
      url: "http://127.0.0.1:3199/health",
      reuseExistingServer: !ci,
      env: testEnv,
      timeout: 60_000,
    },
  ],
});
