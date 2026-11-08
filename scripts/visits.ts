// Usage: npm run visits:count -- [--day YYYY-MM-DD] [--dry-run]
// Counts one day's visits (default: yesterday, UTC) from Caddy's access log
// and saves the day's totals only (src/lib/admin/visits.ts; /privacy,
// "Counting visits"). The log stays where it is, read only, and is deleted
// by Caddy after 7 days as before. Nothing about a visitor is printed or
// kept. It refuses to run unless VISITS_ENABLED=1: counting starts only
// once /privacy says so (the owner, 2026-10-21).
// On the server it runs in the "visits" service, which mounts Caddy's data
// read-only (deploy/compose.yaml), from a daily timer.

import "dotenv/config";
import { createReadStream } from "node:fs";
import { readdir } from "node:fs/promises";
import path from "node:path";
import { createInterface } from "node:readline";
import { createGunzip } from "node:zlib";
import type { LogEntry } from "../src/lib/admin/visits";

const DAY = 24 * 60 * 60 * 1000;

async function* entriesOf(file: string, from: number, to: number) {
  const raw = createReadStream(file);
  const input = file.endsWith(".gz") ? raw.pipe(createGunzip()) : raw;
  for await (const line of createInterface({ input, crlfDelay: Infinity })) {
    if (!line.startsWith("{")) continue;
    try {
      const entry = JSON.parse(line) as LogEntry;
      const ms = (entry.ts ?? 0) * 1000;
      if (ms >= from && ms < to) yield entry;
    } catch {
      // A line cut by a restart is skipped.
    }
  }
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const dayArg = args[args.indexOf("--day") + 1];
  if (process.env.VISITS_ENABLED !== "1" && !dryRun) {
    console.error(
      "Counting visits is off: set VISITS_ENABLED=1 once /privacy describes it.",
    );
    return 2;
  }
  const now = Date.now();
  const day = args.includes("--day")
    ? new Date(`${dayArg}T00:00:00Z`)
    : new Date(Math.floor(now / DAY) * DAY - DAY);
  if (Number.isNaN(day.getTime())) {
    console.error(
      "Usage: npm run visits:count -- [--day YYYY-MM-DD] [--dry-run]",
    );
    return 2;
  }
  const from = day.getTime();
  const to = from + DAY;
  const dir = process.env.CADDY_LOG_DIR ?? "/caddy/logs";
  const files = (await readdir(dir))
    .filter((f) => /^access.*\.log(\.gz)?$/.test(f))
    .map((f) => path.join(dir, f));

  // Counted as the lines are read: a day of the load test's logs, kept
  // whole, ran out of memory (2026-11-04 lesson).
  const { dayCounter } = await import("../src/lib/admin/visits");
  const counter = dayCounter(process.env.SITE_HOST ?? "robotheca.org");
  for (const file of files) {
    for await (const entry of entriesOf(file, from, to)) counter.add(entry);
  }
  const totals = counter.totals();
  const label = day.toISOString().slice(0, 10);
  console.log(
    `${label}: ${totals.pageViews} page views, ${totals.visitors} visitors (${files.length} log files read).`,
  );
  if (dryRun) return 0;

  const { prisma } = await import("../src/lib/prisma-client");
  try {
    const data = {
      pageViews: totals.pageViews,
      visitors: totals.visitors,
      pages: totals.pages,
      referrers: totals.referrers,
      devices: totals.devices,
    };
    await prisma.visitDay.upsert({
      where: { day },
      create: { day, ...data },
      update: data,
    });
    // Each robot page's views, and the day's mark (track A, item 4: the
    // manage page's views per week). Counts only; a count run again for a
    // day replaces its figures.
    const { robotViewRows } = await import("../src/lib/creators/visits");
    const rows = robotViewRows(day, totals.robotPages);
    await prisma.$transaction(
      rows.map((row) =>
        prisma.robotViewDay.upsert({
          where: { day_slug: { day: row.day, slug: row.slug } },
          create: row,
          update: { views: row.views },
        }),
      ),
    );
    console.log(
      `${label}: ${rows.length - 1} robot pages viewed (views per robot kept).`,
    );
    return 0;
  } finally {
    await prisma.$disconnect();
  }
}

main().then(
  (code) => process.exit(code),
  (e) => {
    console.error(e);
    process.exit(1);
  },
);
