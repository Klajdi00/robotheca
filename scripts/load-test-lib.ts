// The load test's arithmetic (scripts/load-test.ts), kept apart so unit
// tests can check it (tests/unit/load-test.test.ts). The method is the one
// of docs/load-tests/2026-10-28.md.

/** "Typical" is the median; "slowest 5%" the 95th percentile. */
export function percentile(sortedMs: number[], p: number): number {
  if (sortedMs.length === 0) return 0;
  const index = Math.min(
    sortedMs.length - 1,
    Math.max(0, Math.ceil((p / 100) * sortedMs.length) - 1),
  );
  return sortedMs[index];
}

export interface Sample {
  page: string;
  ms: number;
  /** HTTP status, or 0 when the request failed (timeout, reset). */
  status: number;
  /** Next's x-nextjs-cache header: HIT, STALE, MISS, or "" for none. */
  cache: string;
}

export interface Summary {
  pages: number;
  perSecond: number;
  typicalMs: number;
  p95Ms: number;
  maxMs: number;
  errors: number;
  errorShare: number;
  /** Answers served from a ready copy (HIT or STALE). */
  fromCopy: number;
}

const ok = (s: Sample) => s.status >= 200 && s.status < 400;

export function summarize(samples: Sample[], seconds: number): Summary {
  const ms = samples.map((s) => s.ms).sort((a, b) => a - b);
  const errors = samples.filter((s) => !ok(s)).length;
  return {
    pages: samples.length,
    perSecond: seconds > 0 ? samples.length / seconds : 0,
    typicalMs: percentile(ms, 50),
    p95Ms: percentile(ms, 95),
    maxMs: ms.at(-1) ?? 0,
    errors,
    errorShare: samples.length ? errors / samples.length : 0,
    fromCopy: samples.filter((s) => s.cache === "HIT" || s.cache === "STALE")
      .length,
  };
}

/** The first sign of strain stops the ramp (the 28 October rule). */
export const STOP = { errorShare: 0.02, p95Ms: 8_000 };

export function strained(summary: Summary): string | null {
  if (summary.errorShare > STOP.errorShare) {
    return `${(summary.errorShare * 100).toFixed(1)}% errors (limit 2%)`;
  }
  if (summary.p95Ms > STOP.p95Ms) {
    return `slowest 5% at ${(summary.p95Ms / 1000).toFixed(1)} s (limit 8 s)`;
  }
  return null;
}

/** One summary per page, for the table "by page" of the last stage. */
export function byPage(
  samples: Sample[],
  seconds: number,
): Array<[string, Summary]> {
  const pages = [...new Set(samples.map((s) => s.page))];
  return pages.map((page) => [
    page,
    summarize(
      samples.filter((s) => s.page === page),
      seconds,
    ),
  ]);
}

const sec = (ms: number) => `${(ms / 1000).toFixed(2)} s`;

/** A Markdown row, as in docs/load-tests/2026-10-28.md. */
export function tableRow(label: string | number, s: Summary): string {
  return `| ${label} | ${s.pages.toLocaleString("en")} | ${s.perSecond.toFixed(1)} | ${sec(s.typicalMs)} | ${sec(s.p95Ms)} | ${sec(s.maxMs)} | ${s.errors} | ${s.fromCopy} |`;
}

export const TABLE_HEAD = [
  "| At once | Pages | Pages a second | Typical | Slowest 5% | Slowest | Errors | From a ready copy |",
  "|---|---|---|---|---|---|---|---|",
];
