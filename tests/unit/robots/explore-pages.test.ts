import { describe, expect, it } from "vitest";
import {
  activeFilters,
  exploreHref,
  parseExploreQuery,
} from "@/lib/robots/explore";

// Explore: numbered pages of 24 robots (2026-10-11; "Show more" before),
// and the filters in use as chips that each remove one.

describe("Explore pages", () => {
  it("starts on the first page and refuses nonsense", () => {
    expect(parseExploreQuery({}).page).toBe(1);
    expect(parseExploreQuery({ page: "3" }).page).toBe(3);
    expect(parseExploreQuery({ page: "0" }).page).toBe(1);
    expect(parseExploreQuery({ page: "-2" }).page).toBe(1);
    expect(parseExploreQuery({ page: "abc" }).page).toBe(1);
    expect(parseExploreQuery({ page: "100000" }).page).toBe(100);
  });
});

describe("exploreHref", () => {
  it("writes the query back as the form sends it, defaults left out", () => {
    expect(exploreHref(parseExploreQuery({}))).toBe("/explore");
    expect(
      exploreHref(
        parseExploreQuery({
          q: "arm",
          category: ["arm", "rover"],
          printable: "1",
          max: "300",
          unpriced: "1",
          sort: "cost-asc",
          page: "2",
        }),
      ),
    ).toBe(
      "/explore?q=arm&category=arm&category=rover&printable=1&max=300&unpriced=1&sort=cost-asc&page=2",
    );
  });

  it("round-trips through parseExploreQuery", () => {
    const query = parseExploreQuery({
      level: "beginner",
      english: "1",
      open: "1",
      page: "4",
    });
    const params = new URLSearchParams(exploreHref(query).split("?")[1]);
    const back: Record<string, string[]> = {};
    for (const [k, v] of params) back[k] = [...(back[k] ?? []), v];
    expect(parseExploreQuery(back)).toEqual(query);
  });
});

describe("activeFilters", () => {
  it("names each filter in use; removing one keeps the others and goes back to page 1", () => {
    const query = parseExploreQuery({
      q: "duck",
      category: ["arm", "rover"],
      max: "500",
      unpriced: "1",
      open: "1",
      sort: "newest",
      page: "3",
    });
    expect(activeFilters(query)).toEqual([
      {
        label: "“duck”",
        href: "/explore?category=arm&category=rover&open=1&max=500&unpriced=1&sort=newest",
      },
      {
        label: "Robot arm",
        href: "/explore?q=duck&category=rover&open=1&max=500&unpriced=1&sort=newest",
      },
      {
        label: "Wheeled",
        href: "/explore?q=duck&category=arm&open=1&max=500&unpriced=1&sort=newest",
      },
      {
        label: "Up to €500, and without a price",
        href: "/explore?q=duck&category=arm&category=rover&open=1&sort=newest",
      },
      {
        label: "Open-source license",
        href: "/explore?q=duck&category=arm&category=rover&max=500&unpriced=1&sort=newest",
      },
    ]);
  });

  it("has none without filters (sorting and pages are not filters)", () => {
    expect(
      activeFilters(parseExploreQuery({ sort: "newest", page: "2" })),
    ).toEqual([]);
  });
});
