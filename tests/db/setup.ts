import { execSync } from "node:child_process";

// Database tests run against TEST_DATABASE_URL (never the development
// database). Migrations are applied before the tests start.
export const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ??
  "postgresql://robotheca:robotheca@localhost:5433/robotheca_test?schema=public";

export default function setup() {
  execSync("npx prisma migrate deploy", {
    env: { ...process.env, DATABASE_URL: TEST_DATABASE_URL },
    stdio: "pipe",
  });
}
