import { execSync } from "node:child_process";
import { requireTestDatabase } from "../../src/lib/test-database";

// Database tests run against TEST_DATABASE_URL (never the development
// database: the lock refuses a name without "test"). Migrations are applied
// before the tests start.
export const TEST_DATABASE_URL = requireTestDatabase(
  process.env.TEST_DATABASE_URL ??
    "postgresql://robotheca:robotheca@localhost:5433/robotheca_test?schema=public",
  "The database tests",
);

export default function setup() {
  execSync("npx prisma migrate deploy", {
    env: { ...process.env, DATABASE_URL: TEST_DATABASE_URL },
    stdio: "pipe",
  });
}
