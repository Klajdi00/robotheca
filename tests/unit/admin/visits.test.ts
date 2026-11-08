import { describe, expect, it } from "vitest";
import { lastWeeks, signUpMethod, weekStart } from "@/lib/admin/stats";
import {
  countable,
  countDay,
  dayCounter,
  deviceOf,
  type LogEntry,
  referrerOf,
} from "@/lib/admin/visits";

const FIREFOX =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:131.0) Gecko/20100101 Firefox/131.0";
const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148";

const view = (
  uri: string,
  ip: string,
  agent = FIREFOX,
  extra: Record<string, string> = {},
): LogEntry => ({
  status: 200,
  request: {
    method: "GET",
    uri,
    client_ip: ip,
    headers: {
      "User-Agent": [agent],
      ...Object.fromEntries(Object.entries(extra).map(([k, v]) => [k, [v]])),
    },
  },
  resp_headers: { "Content-Type": ["text/html; charset=utf-8"] },
});

describe("counting visits from the access log", () => {
  it("counts pages people view, never files, bots, errors or prefetches", () => {
    expect(countable(view("/robots/so-101", "1.2.3.4"))).toBe(true);
    expect(countable(view("/_next/static/chunk.js", "1.2.3.4"))).toBe(false);
    expect(countable(view("/robots/so-101/bom.csv", "1.2.3.4"))).toBe(false);
    expect(countable(view("/", "1.2.3.4", "Googlebot/2.1"))).toBe(false);
    expect(countable(view("/", "1.2.3.4", "curl/8.5.0"))).toBe(false);
    expect(countable({ ...view("/", "1.2.3.4"), status: 404 })).toBe(false);
    expect(
      countable(view("/", "1.2.3.4", FIREFOX, { "Next-Router-Prefetch": "1" })),
    ).toBe(false);
  });

  it("leaves out browsers that ask not to be tracked", () => {
    expect(countable(view("/", "1.2.3.4", FIREFOX, { "Sec-GPC": "1" }))).toBe(
      false,
    );
    expect(countable(view("/", "1.2.3.4", FIREFOX, { DNT: "1" }))).toBe(false);
  });

  it("gives totals only: views, visitors, pages, sites and devices", () => {
    const totals = countDay([
      view("/", "1.2.3.4"),
      view("/robots/so-101", "1.2.3.4"),
      view("/robots/so-101", "5.6.7.8", IPHONE, {
        Referer: "https://www.reddit.com/r/robotics/comments/x",
      }),
      view("/start", "5.6.7.8", IPHONE, {
        Referer: "https://robotheca.org/",
      }),
      view("/", "9.9.9.9", "Googlebot/2.1"),
    ]);
    expect(totals).toEqual({
      pageViews: 4,
      visitors: 2,
      pages: { "/robots/so-101": 2, "/": 1, "/start": 1 },
      referrers: { "reddit.com": 1 },
      devices: { phone: 1, tablet: 0, computer: 1 },
      // Each robot page's views (track A, item 4): counts only.
      robotPages: { "so-101": 2 },
    });
  });

  // The load test's logs (2026-10-28) ran the count out of memory: lines are
  // now counted as they are read, and nothing of them is kept.
  it("counts line by line, keeping counts only", () => {
    const counter = dayCounter("robotheca.org", Buffer.alloc(32));
    for (let i = 0; i < 50_000; i++) {
      counter.add(view(`/robots/r-${i % 7}`, `10.0.${i % 3}.1`));
    }
    const totals = counter.totals();
    expect(totals.pageViews).toBe(50_000);
    expect(totals.visitors).toBe(3);
    expect(Object.keys(totals.pages)).toHaveLength(7);
    expect(totals.devices).toEqual({ phone: 0, tablet: 0, computer: 3 });
    expect(totals).toEqual(
      countDay(
        Array.from({ length: 50_000 }, (_, i) =>
          view(`/robots/r-${i % 7}`, `10.0.${i % 3}.1`),
        ),
        "robotheca.org",
        Buffer.alloc(32),
      ),
    );
  });

  it("cannot match one day's visitors with another's", () => {
    // The same visitor on two days: two counts with two throwaway salts.
    const a = countDay([view("/", "1.2.3.4")]);
    const b = countDay([view("/", "1.2.3.4")]);
    expect(a.visitors).toBe(1);
    expect(b.visitors).toBe(1);
    expect(JSON.stringify(a)).not.toMatch(/1\.2\.3\.4|Firefox/);
  });

  it("names devices and referring sites", () => {
    expect(deviceOf(IPHONE)).toBe("phone");
    expect(deviceOf("Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)")).toBe(
      "tablet",
    );
    expect(deviceOf(FIREFOX)).toBe("computer");
    expect(
      referrerOf(
        view("/", "1", FIREFOX, { Referer: "not a url" }),
        "robotheca.org",
      ),
    ).toBeNull();
  });
});

describe("admin stats helpers", () => {
  it("weeks start on Monday, in UTC", () => {
    // Wednesday 21 October 2026.
    const now = new Date("2026-10-21T18:00:00Z");
    expect(weekStart(now).toISOString()).toBe("2026-10-19T00:00:00.000Z");
    expect(lastWeeks(now, 3).map((d) => d.toISOString().slice(0, 10))).toEqual([
      "2026-10-19",
      "2026-10-12",
      "2026-10-05",
    ]);
  });

  it("tells how an account was opened", () => {
    const at = new Date("2026-10-20T10:00:00Z");
    const later = (ms: number) => new Date(at.getTime() + ms);
    expect(
      signUpMethod({
        createdAt: at,
        accounts: [{ providerId: "github", createdAt: later(500) }],
      }),
    ).toBe("github");
    // An email-link account that linked Google a day later.
    expect(
      signUpMethod({
        createdAt: at,
        accounts: [{ providerId: "google", createdAt: later(86_400_000) }],
      }),
    ).toBe("email");
    expect(signUpMethod({ createdAt: at, accounts: [] })).toBe("email");
  });
});
