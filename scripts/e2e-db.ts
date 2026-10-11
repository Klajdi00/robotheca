// Prepares the browser tests' database (`npm run test:e2e` runs it first):
// created when missing, migrated, and seeded once with the seed robots. The
// lock refuses any database whose name lacks "test" (src/lib/test-database.ts).

import "dotenv/config";
import { execSync } from "node:child_process";
import { Client } from "pg";
import { databaseName } from "../src/lib/test-database";
import { E2E_DATABASE_URL } from "../tests/e2e/support/test-env";

async function main() {
  const name = databaseName(E2E_DATABASE_URL);
  const serverUrl = new URL(E2E_DATABASE_URL);
  serverUrl.pathname = "/postgres";
  serverUrl.search = "";
  const server = new Client({ connectionString: serverUrl.toString() });
  await server.connect();
  const found = await server.query(
    "SELECT 1 FROM pg_database WHERE datname = $1",
    [name],
  );
  if (found.rowCount === 0) {
    // A database name cannot be a query parameter; it passed the lock above.
    await server.query(`CREATE DATABASE "${name.replaceAll('"', '""')}"`);
    console.log(`Created the test database ${name}.`);
  }
  await server.end();

  const env = { ...process.env, DATABASE_URL: E2E_DATABASE_URL };
  execSync("npx prisma migrate deploy", { env, stdio: "inherit" });

  const db = new Client({ connectionString: E2E_DATABASE_URL });
  await db.connect();
  const robots = await db.query<{ n: number }>(
    'SELECT count(*)::int AS n FROM "Robot"',
  );
  await db.end();
  if (robots.rows[0].n === 0) {
    console.log("Seeding the test database (seed robots read from GitHub)…");
    execSync("npm run seed", { env, stdio: "inherit" });
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
