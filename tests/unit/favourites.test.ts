import { describe, expect, it } from "vitest";
import { parseFavouriteChange } from "@/lib/favourite-change";
import { fromThisSite } from "@/lib/same-site";

// Favourites (docs/ACCOUNTS_PLAN.md a): what /api/favourites accepts.

const request = (headers: Record<string, string>) =>
  new Request("http://web:3000/api/favourites", { method: "POST", headers });

describe("fromThisSite", () => {
  const json = { "content-type": "application/json" };

  it("takes the site's own JSON requests", () => {
    expect(
      fromThisSite(
        request({
          ...json,
          host: "robotheca.org",
          origin: "https://robotheca.org",
          "sec-fetch-site": "same-origin",
        }),
      ),
    ).toBe(true);
    // An older browser that says nothing about where it comes from.
    expect(fromThisSite(request({ ...json, host: "robotheca.org" }))).toBe(
      true,
    );
    expect(
      fromThisSite(
        request({
          "content-type": "application/json; charset=utf-8",
          host: "localhost:3110",
          origin: "http://localhost:3110",
        }),
      ),
    ).toBe(true);
  });

  it("refuses another site, and anything that is not JSON", () => {
    expect(
      fromThisSite(
        request({
          ...json,
          host: "robotheca.org",
          origin: "https://evil.example",
        }),
      ),
    ).toBe(false);
    expect(
      fromThisSite(
        request({
          ...json,
          host: "robotheca.org",
          "sec-fetch-site": "cross-site",
        }),
      ),
    ).toBe(false);
    expect(
      fromThisSite(
        request({
          ...json,
          host: "robotheca.org",
          "sec-fetch-site": "same-site",
          origin: "https://sub.robotheca.org",
        }),
      ),
    ).toBe(false);
    // A plain form from anywhere.
    expect(
      fromThisSite(
        request({
          "content-type": "text/plain",
          host: "robotheca.org",
          origin: "https://robotheca.org",
        }),
      ),
    ).toBe(false);
    expect(
      fromThisSite(request({ ...json, host: "robotheca.org", origin: "null" })),
    ).toBe(false);
  });
});

describe("parseFavouriteChange", () => {
  it("reads { kind, slug, on }", () => {
    expect(
      parseFavouriteChange({ kind: "robot", slug: "so-101", on: true }),
    ).toEqual({ kind: "robot", slug: "so-101", on: true });
    expect(
      parseFavouriteChange({ kind: "software", slug: "lerobot", on: false }),
    ).toEqual({ kind: "software", slug: "lerobot", on: false });
  });

  it("refuses anything else", () => {
    for (const body of [
      null,
      "so-101",
      {},
      { kind: "user", slug: "so-101", on: true },
      { kind: "robot", slug: "SO-101", on: true },
      { kind: "robot", slug: "../admin", on: true },
      { kind: "robot", slug: "a".repeat(201), on: true },
      { kind: "robot", slug: "so-101", on: "yes" },
      { kind: "robot", slug: "so-101" },
    ])
      expect(parseFavouriteChange(body)).toBeNull();
  });
});
