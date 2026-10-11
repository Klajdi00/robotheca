import { requireTestDatabase } from "../../../src/lib/test-database";

// Where the browser tests run: their own database, website and worker,
// never the development ones (npm run dev uses ports 3100 and 3199 with the
// main database). The lock refuses any database without "test" in its name.

const ci = !!process.env.CI;

export const E2E_DATABASE_URL = requireTestDatabase(
  process.env.E2E_DATABASE_URL ??
    "postgresql://robotheca:robotheca@localhost:5433/robotheca_e2e_test?schema=public",
  "The browser tests",
);

// CI runs nothing else: it keeps the usual ports (Lighthouse uses 3100 too).
export const E2E_PORT = ci ? 3100 : 3110;
export const E2E_WORKER_PORT = ci ? 3199 : 3198;
export const E2E_BASE_URL = `http://localhost:${E2E_PORT}`;
