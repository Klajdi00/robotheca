// A load test of Robotheca, repeatable (track C item 3; the method of
// docs/load-tests/2026-10-28.md, now in the repository). The lead runs it
// on the live site at night after a deploy; it needs no other tool.
//
//   npx tsx scripts/load-test.ts --base https://robotheca.org [options]
//
// Options:
//   --stages 2,4,8,16,24   visitors at once, one stage each (default)
//   --seconds 45           length of a stage (default 45)
//   --pause 15             seconds between stages (default 15)
//   --robots a,b,c,d       robot pages in the mix (default: four seed robots)
//   --out results.json     where to write every measure (default: none)
//   --dry                  print the plan and the pages, request nothing
//
// Each visitor asks for the pages of the mix in turn, reading every page to
// the end; the ramp stops at the first sign of strain (more than 2% errors,
// or the slowest 5% over 8 s). Its user agent says "bot", so the nightly
// visit count leaves it out (src/lib/admin/visits.ts). One computer is one
// visitor for Caddy, which sends it to one web process: the result measures
// one process (docs/load-tests/2026-10-28.md).

import { writeFileSync } from "node:fs";
import {
  byPage,
  type Sample,
  STOP,
  strained,
  summarize,
  TABLE_HEAD,
  tableRow,
} from "./load-test-lib";

const USER_AGENT = "RobothecaLoadTest/1.0 (our own site; bot)";
const TIMEOUT_MS = 30_000;

function option(name: string, fallback?: string): string | undefined {
  const at = process.argv.indexOf(`--${name}`);
  return at > -1 ? process.argv[at + 1] : fallback;
}

/** The mix: the pages a press visit lands on, and the slowest ones. */
function mix(robots: string[]): string[] {
  return [
    "/",
    "/explore",
    "/explore/robot-arms",
    "/collections",
    "/collections/under-200",
    "/software",
    "/press",
    // Made at each visit (filters): to see they still hold.
    "/explore?max=200",
    "/explore?q=arm",
    ...robots.map((slug) => `/robots/${slug}`),
  ];
}

async function visit(base: string, page: string): Promise<Sample> {
  const started = performance.now();
  try {
    const response = await fetch(new URL(page, base), {
      headers: { "user-agent": USER_AGENT, "accept-encoding": "gzip, br" },
      redirect: "manual",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    await response.arrayBuffer(); // every page read to the end
    return {
      page,
      ms: performance.now() - started,
      status: response.status,
      cache: response.headers.get("x-nextjs-cache") ?? "",
    };
  } catch {
    return { page, ms: performance.now() - started, status: 0, cache: "" };
  }
}

async function stage(
  base: string,
  pages: string[],
  visitors: number,
  seconds: number,
): Promise<Sample[]> {
  const samples: Sample[] = [];
  const end = performance.now() + seconds * 1000;
  await Promise.all(
    Array.from({ length: visitors }, async (_, n) => {
      // Visitors start at different pages, so they do not all ask for one.
      let i = n % pages.length;
      while (performance.now() < end) {
        samples.push(await visit(base, pages[i]));
        i = (i + 1) % pages.length;
      }
    }),
  );
  return samples;
}

const sleep = (s: number) => new Promise((r) => setTimeout(r, s * 1000));

async function main() {
  const base = option("base");
  if (!base || !/^https?:\/\//.test(base)) {
    console.error(
      "Usage: npx tsx scripts/load-test.ts --base <https://site> [--stages 2,4,8] [--seconds 45] [--pause 15] [--robots a,b] [--out file.json] [--dry]",
    );
    return 2;
  }
  const stages = option("stages", "2,4,8,16,24")!.split(",").map(Number);
  const seconds = Number(option("seconds", "45"));
  const pause = Number(option("pause", "15"));
  const robots = option("robots", "so-101,lekiwi,parol6,koch-v1-1")!.split(",");
  const pages = mix(robots);
  const out = option("out");

  console.log(`Load test of ${base}, ${new Date().toISOString()}`);
  console.log(
    `Stages ${stages.join(", ")} at once, ${seconds} s each, ${pause} s apart; stop above ${STOP.errorShare * 100}% errors or a slowest 5% over ${STOP.p95Ms / 1000} s.`,
  );
  console.log(`Pages (${pages.length}): ${pages.join("  ")}`);
  if (process.argv.includes("--dry")) return 0;

  const results: Array<{ visitors: number; samples: Sample[] }> = [];
  console.log(["", ...TABLE_HEAD].join("\n"));
  for (const [i, visitors] of stages.entries()) {
    if (i > 0) await sleep(pause);
    const samples = await stage(base, pages, visitors, seconds);
    results.push({ visitors, samples });
    const summary = summarize(samples, seconds);
    console.log(tableRow(visitors, summary));
    const why = strained(summary);
    if (why) {
      console.log(`\nStopped at ${visitors} at once: ${why}.`);
      break;
    }
  }

  const last = results.at(-1);
  if (last) {
    console.log(`\nBy page at ${last.visitors} at once:\n`);
    console.log(TABLE_HEAD[0].replace("| At once |", "| Page |"));
    console.log(TABLE_HEAD[1]);
    for (const [page, s] of byPage(last.samples, seconds)) {
      console.log(tableRow(`\`${page}\``, s));
    }
  }
  if (out) {
    writeFileSync(out, JSON.stringify({ base, stages, seconds, results }));
    console.log(`\nEvery measure: ${out}`);
  }
  return 0;
}

main().then(
  (code) => process.exit(code),
  (error) => {
    console.error(error);
    process.exit(1);
  },
);
