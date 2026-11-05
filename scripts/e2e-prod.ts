// Usage: npm run test:e2e:prod -- [Playwright arguments]
// The browser tests against a production build (2026-10-16): in full runs
// the development server stalled on stored 3D previews ("1 KB of 1.3 MB",
// a different robot each time), while a production build passed all 229
// tests in 2.8 minutes. The build goes to .next-e2e (beside `npm run dev`'s
// .next) with the test server's address; `npm run test:e2e` then starts
// `next start` on it (E2E_PROD, playwright.config.ts).

import { spawnSync } from "node:child_process";
import { freemem } from "node:os";
import { E2E_BASE_URL, E2E_DATABASE_URL } from "../tests/e2e/support/test-env";

function run(command: string, env: Record<string, string>): number {
  const result = spawnSync(command, {
    stdio: "inherit",
    shell: true,
    env: { ...process.env, ...env },
  });
  return result.status ?? 1;
}

/**
 * Under this much free memory the build runs with one worker (the owner,
 * 2026-11-04: the full check failed at random with about 4 GB free, and
 * closing Chrome each time is not a way to work). The browser tests
 * already run one at a time (check:all's --workers=1). 6 GB since
 * 2026-11-05: a build that started with 4.7 GB free ran the computer out
 * of memory; one worker costs about a minute.
 */
const LOW_MEMORY = 6e9;

function main() {
  const free = freemem();
  const low = free < LOW_MEMORY;
  console.log(
    `e2e-prod: ${(free / 1e9).toFixed(1)} GB free${low ? ": building with one worker (slower)" : ""}`,
  );
  const built = run("npm run build", {
    ...(low && { ROBOTHECA_LOW_MEMORY_BUILD: "1" }),
    NEXT_DIST_DIR: ".next-e2e",
    DATABASE_URL: E2E_DATABASE_URL,
    NEXT_PUBLIC_SITE_URL: E2E_BASE_URL,
    BETTER_AUTH_URL: E2E_BASE_URL,
    // Pages made when the site is built (terms, privacy…) show the test
    // banner too, as the browser tests' server does (capacity fix 3).
    ROBOTHECA_TEST_MODE: "1",
  });
  if (built !== 0) return built;
  const args = process.argv.slice(2).join(" ");
  return run(`npm run test:e2e -- ${args}`, { E2E_PROD: "1" });
}

process.exit(main());
