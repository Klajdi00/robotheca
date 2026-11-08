import { defineConfig, devices } from "@playwright/test";
import {
  E2E_BASE_URL,
  E2E_DATABASE_URL,
  E2E_PORT,
  E2E_WORKER_PORT,
} from "./tests/e2e/support/test-env";

// The browser tests start their own website and worker on their own ports
// and database (tests/e2e/support/test-env.ts): a running `npm run dev` is
// never reused, so tests never write to the development database. Prepare
// the test database with `npm run test:e2e` (scripts/e2e-db.ts).
const ci = !!process.env.CI;
// Against a production build (`npm run test:e2e:prod`, which builds first):
// CI, and the local full check since 2026-10-16.
const production = ci || !!process.env.E2E_PROD;
// The import tests publish robots: they run alone, after the others.
const importTests = /import\.spec\.ts/;
// The website and the worker run with the same settings.
const testEnv = {
  DATABASE_URL: E2E_DATABASE_URL,
  WORKER_PORT: String(E2E_WORKER_PORT),
  NEXT_PUBLIC_SITE_URL: E2E_BASE_URL,
  BETTER_AUTH_URL: E2E_BASE_URL,
  // Locally, a build folder of their own beside `npm run dev`'s.
  ...(ci ? {} : { NEXT_DIST_DIR: ".next-e2e" }),
  // Pinned exchange rates so prices in tests do not depend on the ECB.
  EXCHANGE_RATES_FIXTURE: "tests/fixtures/ecb-eurofxref-daily.xml",
  // GitHub and the LLM replaced by tests/fixtures (never real calls).
  ROBOTHECA_TEST_MODE: "1",
  // The "admin" person of the GitHub fixtures.
  ADMIN_GITHUB_IDS: "9999",
  // The build assistant as during the owner's test: admins only, answers
  // from the fixture model; a high daily limit, as runs add up in a day.
  ASSISTANT_ENABLED: "admins",
  ASSISTANT_DAILY_LIMIT: "1000",
  // One admin asks many questions in a few seconds across the tests.
  ASSISTANT_PER_MINUTE: "1000",
  // "Suggest a correction" (track A, B12), shown while the owner reads
  // its /privacy lines (src/lib/suggestions/fields.ts).
  SUGGESTIONS_PREVIEW: "1",
  // Google sign-in is offered (tests sign in with test sessions: Google is
  // never contacted).
  GOOGLE_CLIENT_ID: "test-not-used",
  GOOGLE_CLIENT_SECRET: "test-not-used",
  // Production runs two web processes that tell each other when an action
  // makes a page's copy again (capacity fix 5): here the test website is
  // its own peer, so every action in the tests sends that signed message
  // too (src/lib/cache/peers.ts; a failure is logged as "[refresh]").
  WEB_PEERS: E2E_BASE_URL,
};

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: ci,
  retries: ci ? 1 : 0,
  reporter: ci ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: E2E_BASE_URL,
    trace: "on-first-retry",
    // A browser in the euro area: "≈" prices follow the browser's languages
    // (src/lib/money/currencies.ts), and the tests read "≈ €". The other
    // currencies have their own spec (currency.spec.ts).
    locale: "en-IE",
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
      // CI and `npm run test:e2e:prod` build first and test the production
      // server.
      command: `npx next ${production ? "start" : "dev"} -p ${E2E_PORT}`,
      url: E2E_BASE_URL,
      reuseExistingServer: false,
      env: testEnv,
      timeout: 120_000,
    },
    {
      // The worker reads and publishes imports (docs/SECURITY.md §1.3).
      command: "npm run worker",
      url: `http://127.0.0.1:${E2E_WORKER_PORT}/health`,
      reuseExistingServer: false,
      env: testEnv,
      timeout: 60_000,
    },
  ],
});
