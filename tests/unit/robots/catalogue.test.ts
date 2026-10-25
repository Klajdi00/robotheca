import { describe, expect, it } from "vitest";
import {
  activeFilters,
  categoryFromSlug,
  exploreHref,
  exploreRobots,
  isFiltered,
  isReadyToBuild,
  NO_FILTERS,
  PAGE_SIZE,
  pageWindow,
  paginate,
  parseExploreQuery,
  requestHref,
  type RobotSummary,
} from "@/lib/robots/explore";
import {
  allScopes,
  catalogueHref,
  catalogueMetadata,
  categoryScope,
  collectionByName,
  collectionLinks,
  COLLECTIONS,
  listedCollections,
  MIN_ROBOTS,
  narrowLinks,
  scopeOf,
  scopeQuery,
  typeLinks,
} from "@/lib/robots/collections";
import { KNOWN_ORIGINS } from "@/lib/robots/origin";
import {
  HOME_FLOOR,
  type HomeItem,
  ROW_SIZE,
  themedRows,
  typeRows,
} from "@/lib/robots/home-rows";
import type { SoftwareSummary } from "@/lib/software/public";

// The catalogue redesign (docs/CATALOGUE_REDESIGN.md, the owner's
// decisions of 2026-10-11).

const robot = (
  name: string,
  extra: Partial<RobotSummary> = {},
): RobotSummary => ({
  slug: name.toLowerCase().replace(/\s+/g, "-"),
  name,
  summary: `${name} summary`,
  category: "arm",
  difficulty: "intermediate",
  tools: [],
  printable: false,
  hasUrdf: false,
  commercialUse: "YES",
  cost: null,
  costEur: null,
  image: null,
  createdAt: new Date("2026-10-04"),
  labels: [],
  noLicense: false,
  noCost: false,
  photoWithheld: false,
  openSource: true,
  englishGuide: true,
  guideFrom: null,
  buildability: null,
  unfinished: false,
  origin: null,
  ...extra,
});

const photo = { src: "/p.jpg", alt: "" };
const names = (robots: RobotSummary[]) => robots.map((r) => r.name);
/** Long after every test robot was added: no "this week" row. */
const LATER = new Date("2027-06-01");

describe("the address of Explore", () => {
  it("reads the new filters, the view and the default sort", () => {
    const query = parseExploreQuery({
      build: ["ready", "nonsense", "ready"],
      label: ["competition", "spaceship"],
      origin: ["cn", "China", "HK"],
      photo: "1",
      view: "list",
    });
    expect(query).toMatchObject({
      build: ["ready"],
      labels: ["competition"],
      origins: ["CN", "HK"],
      photo: true,
      view: "list",
      sort: "buildability",
    });
    expect(parseExploreQuery({ view: "table" }).view).toBe("grid");
  });

  it("leaves the defaults out and round-trips", () => {
    expect(exploreHref(parseExploreQuery({ sort: "buildability" }))).toBe(
      "/explore",
    );
    const query = parseExploreQuery({
      build: "effort",
      label: "work_in_progress",
      origin: "CN",
      photo: "1",
      sort: "name",
      view: "list",
      page: "3",
    });
    const href = exploreHref(query);
    expect(href).toBe(
      "/explore?build=effort&label=work_in_progress&origin=CN&photo=1&sort=name&view=list&page=3",
    );
    const back: Record<string, string[]> = {};
    for (const [k, v] of new URLSearchParams(href.split("?")[1])) {
      back[k] = [...(back[k] ?? []), v];
    }
    expect(parseExploreQuery(back)).toEqual(query);
  });

  it("tells a tidy address from the form's (empty fields, order)", () => {
    const params = { category: "arm", max: "", q: "parol" };
    expect(requestHref("/explore", params)).toBe(
      "/explore?category=arm&max=&q=parol",
    );
    const tidy = exploreHref(parseExploreQuery(params));
    expect(tidy).toBe("/explore?q=parol&category=arm");
    // The tidy address is stable: no redirect loop.
    const back = Object.fromEntries(new URLSearchParams(tidy.split("?")[1]));
    expect(requestHref("/explore", back)).toBe(tidy);
  });

  it("view, sort and page are not filters", () => {
    const query = parseExploreQuery({
      view: "list",
      sort: "newest",
      page: "2",
    });
    expect(isFiltered(query)).toBe(false);
    expect(activeFilters(query)).toEqual([]);
  });

  it("names the new filters as chips", () => {
    const labels = activeFilters(
      parseExploreQuery({
        build: "ready",
        origin: "CN",
        label: "competition",
        photo: "1",
      }),
    ).map((f) => f.label);
    expect(labels).toEqual([
      "Ready to build",
      "Competition robot",
      "From China",
      "Has a photo",
    ]);
  });
});

describe("filters", () => {
  const robots = [
    robot("Ready", { buildability: 90, image: photo, origin: "CN" }),
    robot("Unlicensed", { buildability: 95, noLicense: true }),
    robot("Unfinished", {
      buildability: 85,
      unfinished: true,
      labels: ["work_in_progress"],
    }),
    robot("Effort", { buildability: 60, labels: ["competition"] }),
    robot("Sketchy", { buildability: 20, origin: "HK" }),
    robot("Unmeasured"),
  ];
  const shown = (params: Record<string, string | string[]>) =>
    names(exploreRobots(robots, parseExploreQuery(params)));

  it("Ready to build needs a license and a finished design", () => {
    expect(robots.filter(isReadyToBuild).map((r) => r.name)).toEqual(["Ready"]);
    expect(shown({ build: "ready" })).toEqual(["Ready"]);
    expect(shown({ build: "effort" })).toEqual(["Effort"]);
    expect(shown({ build: ["ready", "effort"] })).toEqual(["Ready", "Effort"]);
  });

  it("filters by photo, label and origin; an unknown origin is never matched", () => {
    expect(shown({ photo: "1" })).toEqual(["Ready"]);
    expect(shown({ label: "competition" })).toEqual(["Effort"]);
    expect(shown({ origin: "CN" })).toEqual(["Ready"]);
    expect(shown({ origin: ["CN", "HK"] })).toEqual(["Ready", "Sketchy"]);
  });

  it("a budget: a 'from' cost within it counts as unknown, over it as over (missions, 2026-10-22)", () => {
    const parts = (amount: number, partial = false) => ({
      amount,
      currency: "EUR",
      source: "parts" as const,
      ...(partial && { partial: true }),
    });
    const priced = [
      robot("Full 150", { cost: parts(150), costEur: 150 }),
      robot("Full 250", { cost: parts(250), costEur: 250 }),
      robot("From 33", { cost: parts(33, true), costEur: 33 }),
      robot("From 232", { cost: parts(232, true), costEur: 232 }),
      robot("No price"),
    ];
    const within = (params: Record<string, string>) =>
      names(exploreRobots(priced, parseExploreQuery(params)));
    expect(within({ max: "200" })).toEqual(["Full 150"]);
    expect(within({ max: "200", unpriced: "1", sort: "cost-asc" })).toEqual([
      "Full 150",
      "From 33",
      "No price",
    ]);
  });
});

describe("the default sort", () => {
  it("puts Ready to build first, then the score, then the name", () => {
    const robots = [
      robot("Zeta", { buildability: 50 }),
      robot("No license", { buildability: 99, noLicense: true }),
      robot("Beta", { buildability: 81 }),
      robot("Alpha", { buildability: 81 }),
      robot("In progress", { buildability: 97, unfinished: true }),
      robot("Unmeasured"),
      robot("Top", { buildability: 92 }),
    ];
    expect(names(exploreRobots(robots, NO_FILTERS))).toEqual([
      "Top",
      "Alpha",
      "Beta",
      "No license",
      "In progress",
      "Zeta",
      "Unmeasured",
    ]);
  });
});

describe("numbered pages", () => {
  const many = Array.from({ length: 50 }, (_, i) =>
    robot(`Robot ${String(i + 1).padStart(2, "0")}`),
  );

  it("shows one page of 24, not every page so far", () => {
    const page2 = paginate(many, 2);
    expect(page2.items).toHaveLength(PAGE_SIZE);
    expect(page2.items[0].name).toBe("Robot 25");
    expect(page2).toMatchObject({
      page: 2,
      pages: 3,
      total: 50,
      from: 25,
      to: 48,
    });
    const page3 = paginate(many, 3);
    expect(page3.items.map((r) => r.name)).toEqual(["Robot 49", "Robot 50"]);
  });

  it("keeps one page without results, and an old link past the end is empty", () => {
    expect(paginate([], 1)).toMatchObject({ pages: 1, from: 0, to: 0 });
    expect(paginate(many, 9)).toMatchObject({
      items: [],
      pages: 3,
      from: 0,
    });
  });

  it("numbers the first, the last and the neighbours of the current page", () => {
    expect(pageWindow(1, 1)).toEqual([1]);
    expect(pageWindow(1, 8)).toEqual([1, 2, "gap", 8]);
    expect(pageWindow(4, 8)).toEqual([1, 2, 3, 4, 5, "gap", 8]);
    expect(pageWindow(5, 9)).toEqual([1, "gap", 4, 5, 6, "gap", 9]);
    expect(pageWindow(8, 8)).toEqual([1, "gap", 7, 8]);
    expect(pageWindow(2, 3)).toEqual([1, 2, 3]);
  });
});

describe("category pages and collections", () => {
  it("map type slugs both ways", () => {
    expect(categoryScope("arm").path).toBe("/explore/robot-arms");
    expect(categoryScope("self_driving_scale").path).toBe(
      "/explore/self-driving",
    );
    expect(categoryFromSlug("robot-arms")).toBe("arm");
    expect(categoryFromSlug("arm")).toBeNull();
  });

  it("include the owner's addresses", () => {
    expect(collectionByName("under-200")?.path).toBe("/collections/under-200");
    expect(collectionByName("from-china")?.filters).toEqual({
      origins: ["CN"],
    });
    expect(collectionByName("nope")).toBeNull();
  });

  it("each page has its own filters: one address per page", () => {
    const keys = allScopes().map((s) =>
      JSON.stringify(scopeQuery(s), Object.keys(NO_FILTERS).sort()),
    );
    expect(new Set(keys).size).toBe(keys.length);
    for (const c of COLLECTIONS) expect(scopeOf(scopeQuery(c))).toBe(c);
  });

  it("links to a category or collection page when the filters are exactly its own", () => {
    const href = (params: Record<string, string | string[]>) =>
      catalogueHref(parseExploreQuery(params));
    expect(href({ category: "arm" })).toBe("/explore/robot-arms");
    expect(
      href({ category: "arm", sort: "newest", view: "list", page: "2" }),
    ).toBe("/explore/robot-arms?sort=newest&view=list&page=2");
    expect(href({ origin: "cn" })).toBe("/collections/from-china");
    expect(href({ max: "200" })).toBe("/collections/under-200");
    // More filters: Explore (not indexed).
    expect(href({ category: "arm", level: "beginner" })).toBe(
      "/explore?category=arm&level=beginner",
    );
    expect(href({ category: ["arm", "rover"] })).toBe(
      "/explore?category=arm&category=rover",
    );
    expect(href({ max: "200", unpriced: "1" })).toBe(
      "/explore?max=200&unpriced=1",
    );
    expect(href({ page: "2" })).toBe("/explore?page=2");
  });

  it("removing a chip leads to the page of the filters left", () => {
    const query = parseExploreQuery({ category: "arm", level: "beginner" });
    expect(activeFilters(query, catalogueHref).map((f) => f.href)).toEqual([
      "/collections/beginner",
      "/explore/robot-arms",
    ]);
  });
});

describe("links between pages", () => {
  const robots = [
    robot("Arm A", { difficulty: "beginner", image: photo, buildability: 90 }),
    robot("Arm B", { costEur: 120 }),
    robot("Arm C", { difficulty: "advanced" }),
    robot("Kiwi", { category: "rover", origin: "CN" }),
  ];

  it("types with robots, the largest first", () => {
    expect(typeLinks(robots)).toEqual([
      { href: "/explore/robot-arms", label: "Robot arms", count: 3 },
      { href: "/explore/wheeled", label: "Wheeled robots", count: 1 },
    ]);
  });

  it("a category page narrows by level, readiness, budget and photo", () => {
    const links = narrowLinks(robots, scopeQuery(categoryScope("arm")));
    expect(links).toEqual([
      {
        href: "/explore?category=arm&level=beginner",
        label: "Beginner",
        count: 1,
      },
      {
        href: "/explore?category=arm&level=intermediate",
        label: "Intermediate",
        count: 1,
      },
      {
        href: "/explore?category=arm&level=advanced",
        label: "Advanced",
        count: 1,
      },
      {
        href: "/explore?category=arm&build=ready",
        label: "Ready to build",
        count: 1,
      },
      { href: "/explore?category=arm&max=200", label: "Under €200", count: 1 },
      { href: "/explore?category=arm&photo=1", label: "Has a photo", count: 1 },
    ]);
  });

  it("a collection narrows by type", () => {
    const china = collectionByName("from-china")!;
    // One robot from China: nothing to narrow.
    expect(narrowLinks(robots, scopeQuery(china))).toEqual([]);
  });
});

describe("search engines", () => {
  const arms = categoryScope("arm");
  const meta = (params: Record<string, string>, scope = arms, total = 30) =>
    catalogueMetadata({
      query: { ...parseExploreQuery(params), ...(scope?.filters ?? {}) },
      scope,
      title: scope?.title ?? "Explore robots",
      description: "d",
      total,
    });

  it("index category pages, page 2 with its own address", () => {
    expect(meta({})).toMatchObject({
      title: "Robot arms",
      alternates: { canonical: "/explore/robot-arms" },
    });
    expect(meta({}).robots).toBeUndefined();
    expect(meta({ page: "2" })).toMatchObject({
      title: "Robot arms, page 2",
      alternates: { canonical: "/explore/robot-arms?page=2" },
    });
    expect(meta({ page: "2" }).robots).toBeUndefined();
  });

  it("keep sorted, list and out-of-range pages out", () => {
    const variants: Array<Record<string, string>> = [
      { sort: "name" },
      { view: "list" },
      { page: "3" },
    ];
    for (const params of variants) {
      expect(meta(params)).toMatchObject({
        alternates: { canonical: "/explore/robot-arms" },
        robots: { index: false, follow: true },
      });
    }
  });

  it("keep filtered Explore out, canonical to the closest category", () => {
    const explore = (params: Record<string, string | string[]>) =>
      catalogueMetadata({
        query: parseExploreQuery(params),
        scope: null,
        title: "Explore robots",
        description: "d",
        total: 5,
      });
    expect(explore({})).toMatchObject({
      alternates: { canonical: "/explore" },
    });
    expect(explore({}).robots).toBeUndefined();
    expect(explore({ category: "arm", level: "beginner" })).toMatchObject({
      alternates: { canonical: "/explore/robot-arms" },
      robots: { index: false, follow: true },
    });
    expect(explore({ q: "duck" })).toMatchObject({
      alternates: { canonical: "/explore" },
      robots: { index: false, follow: true },
    });
  });
});

describe("home rows", () => {
  const robots = [
    ...Array.from({ length: 20 }, (_, i) =>
      robot(`Arm ${String(i + 1).padStart(2, "0")}`, {
        image: photo,
        buildability: 70 + i,
        createdAt: new Date(2026, 9, 1 + i),
      }),
    ),
    robot("Kiwi", {
      category: "rover",
      difficulty: "beginner",
      image: photo,
      buildability: 55,
      costEur: 150,
      createdAt: new Date("2026-01-01"),
    }),
    robot("Cheap", {
      category: "drone",
      costEur: 90,
      difficulty: "advanced",
      buildability: 60,
    }),
    // Under the floor, or not scored yet: never in a row but Featured,
    // though they would come first in New, Easiest, Beginner and Under €200.
    robot("Flimsy", {
      category: "rover",
      difficulty: "beginner",
      image: photo,
      buildability: 49,
      costEur: 50,
      createdAt: new Date("2026-12-01"),
    }),
    robot("Unscored", {
      category: "rover",
      difficulty: "beginner",
      image: photo,
      costEur: 20,
      createdAt: new Date("2026-12-02"),
    }),
    ...Array.from({ length: 3 }, (_, i) =>
      robot(`Dog ${i + 1}`, { category: "quadruped", buildability: 60 }),
    ),
  ];

  it("themed rows hold at most 8 robots, and no robot twice in the first three", () => {
    const rows = themedRows(robots, LATER);
    expect(rows.map((r) => r.title)).toEqual([
      "Best documented",
      "New on Robotheca",
      "Easiest to build",
      "Beginner picks",
      "Under €200",
    ]);
    for (const row of rows) {
      expect(row.robots.length).toBeLessThanOrEqual(ROW_SIZE);
    }
    const top = rows.slice(0, 3).flatMap((r) => r.robots.map((x) => x.slug));
    expect(new Set(top).size).toBe(top.length);
    // Featured: a photo and 70 or more, the best first.
    expect(names(rows[0].robots)).toEqual([
      "Arm 20",
      "Arm 19",
      "Arm 18",
      "Arm 17",
      "Arm 16",
      "Arm 15",
      "Arm 14",
      "Arm 13",
    ]);
    // New: the newest of the others above the floor (not Flimsy, Unscored).
    expect(rows[1].robots[0].name).toBe("Arm 12");
    // Easiest to build: beginner first.
    expect(rows[2].robots[0].name).toBe("Kiwi");
    // Under €200: the cheapest first, photo or not.
    expect(names(rows[4].robots)).toEqual(["Cheap", "Kiwi"]);
    expect(rows[4].href).toBe("/collections/under-200");
    expect(rows[3].note).toBe(
      "Robots marked beginner with a buildability of 50 or more (1 robot so far)",
    );
    expect(names(rows[3].robots)).toEqual(["Kiwi"]);
  });

  it("every row but Featured has a floor of 50; Featured keeps 70 and a photo (2026-10-15)", () => {
    const rows = [...themedRows(robots, LATER), ...typeRows(robots)];
    const shown = rows.flatMap((r) => r.robots);
    expect(shown.length).toBeGreaterThan(0);
    for (const r of shown) {
      expect(r.buildability).not.toBeNull();
      expect(r.buildability!).toBeGreaterThanOrEqual(HOME_FLOOR);
    }
    expect(names(shown)).not.toContain("Flimsy");
    expect(names(shown)).not.toContain("Unscored");
    // A score of exactly 50 is in.
    const fifty = robot("Fifty", { difficulty: "beginner", buildability: 50 });
    expect(
      themedRows([fifty], LATER).find((r) => r.id === "beginner")?.robots,
    ).toEqual([fifty]);
    const featured = themedRows(robots, LATER).find(
      (r) => r.id === "best-documented",
    )!;
    for (const r of featured.robots) {
      expect(r.image).not.toBeNull();
      expect(r.buildability!).toBeGreaterThanOrEqual(70);
    }
  });

  it("empty rows are left out", () => {
    expect(themedRows([robot("Lonely")], LATER)).toEqual([]);
    // Robots only under the floor: no row at all.
    expect(
      themedRows(
        [
          robot("Low", {
            difficulty: "beginner",
            buildability: 30,
            costEur: 9,
          }),
        ],
        LATER,
      ),
    ).toEqual([]);
  });

  describe("the dated rows (2026-10-16)", () => {
    const NOW = new Date("2026-10-16T12:00:00Z");
    const day = (n: number) => new Date(NOW.getTime() - n * 86_400_000);
    const good = (name: string, extra: Partial<RobotSummary> = {}) =>
      robot(name, {
        image: photo,
        buildability: 60,
        createdAt: day(30),
        ...extra,
      });

    it("Trending this week: the most new GitHub stars, with no count shown", () => {
      const rows = themedRows(
        [
          good("Calm", { starsThisWeek: 0 }),
          good("Hot", { starsThisWeek: 120 }),
          good("Warm", { starsThisWeek: 15 }),
          good("Mild", { starsThisWeek: 3 }),
          good("Unknown", { starsThisWeek: null }),
        ],
        NOW,
      );
      const trending = rows.find((r) => r.id === "trending")!;
      expect(names(trending.robots)).toEqual(["Hot", "Warm", "Mild"]);
      expect(trending.href).toBeUndefined();
      expect(trending.note).not.toMatch(/\d+ stars/);
    });

    it("a dated row with fewer than 3 robots is left out", () => {
      const rows = themedRows(
        [
          good("Hot", { starsThisWeek: 120 }),
          good("Warm", { starsThisWeek: 15 }),
        ],
        NOW,
      );
      expect(rows.map((r) => r.id)).not.toContain("trending");
    });

    it("New this week when 3 robots or more were added in the last 7 days", () => {
      const week = [
        good("Monday", { createdAt: day(4) }),
        good("Tuesday", { createdAt: day(3) }),
        good("Today", { createdAt: day(0) }),
        good("Old", { createdAt: day(20) }),
      ];
      const fresh = themedRows(week, NOW).find((r) => r.id === "new")!;
      expect(fresh.title).toBe("New this week");
      expect(names(fresh.robots)).toEqual(["Today", "Tuesday", "Monday"]);
      // Otherwise the latest robots added, as before.
      const quiet = themedRows(
        [good("Today", { createdAt: day(0) }), good("Old")],
        NOW,
      ).find((r) => r.id === "new")!;
      expect(quiet.title).toBe("New on Robotheca");
      expect(names(quiet.robots)).toEqual(["Today", "Old"]);
    });

    it("the dated rows mix robots and software, in turn, each in its own order", () => {
      const entry = (
        name: string,
        extra: Partial<SoftwareSummary>,
      ): SoftwareSummary => ({
        slug: name.toLowerCase(),
        name,
        originalName: null,
        summary: null,
        kind: "SOFTWARE",
        category: "MIDDLEWARE",
        type: "LIBRARY",
        role: null,
        difficulty: "BEGINNER",
        organisation: null,
        codeLicense: "MIT",
        weightsLicense: null,
        assetsLicense: null,
        perPackage: false,
        commercialUse: "YES",
        labels: [],
        status: "active",
        lastCommitAt: null,
        ...extra,
      });
      const cards = (row: { items?: HomeItem[] }) =>
        (row.items ?? []).map((i) =>
          i.kind === "robot"
            ? `robot:${i.robot.name}`
            : `software:${i.entry.name}`,
        );
      const rows = themedRows(
        [
          good("Hot", { starsThisWeek: 50 }),
          good("Warm", { starsThisWeek: 5 }),
        ],
        NOW,
        [
          entry("Nav2", { starsThisWeek: 900, publishedAt: day(1) }),
          entry("Zenoh", { starsThisWeek: 40, publishedAt: day(2) }),
          entry("Quiet", { starsThisWeek: 0, publishedAt: day(30) }),
          entry("Fresh", { publishedAt: day(0) }),
        ],
      );
      const trending = rows.find((r) => r.id === "trending")!;
      // Software's many more stars never push the robots out.
      expect(cards(trending)).toEqual([
        "robot:Hot",
        "software:Nav2",
        "robot:Warm",
        "software:Zenoh",
      ]);
      expect(names(trending.robots)).toEqual(["Hot", "Warm"]);
      // New this week: the software published in the last 7 days.
      const fresh = rows.find((r) => r.id === "new")!;
      expect(fresh.title).toBe("New this week");
      expect(cards(fresh)).toEqual([
        "software:Fresh",
        "software:Nav2",
        "software:Zenoh",
      ]);
    });

    it("Just open-sourced: repositories created on GitHub in the last 6 months", () => {
      const rows = themedRows(
        [
          good("Fresh", { repoCreatedAt: day(10) }),
          good("Spring", { repoCreatedAt: day(150) }),
          good("Summer", { repoCreatedAt: day(60) }),
          good("Ancient", { repoCreatedAt: day(900) }),
          good("Unread", { repoCreatedAt: null }),
        ],
        NOW,
      );
      const open = rows.find((r) => r.id === "open-sourced")!;
      expect(names(open.robots)).toEqual(["Fresh", "Summer", "Spring"]);
      expect(open.title).toBe("Just open-sourced");
    });
  });

  it("one row per type with 4 robots or more above the floor, the largest first", () => {
    const rows = typeRows(robots);
    expect(rows.map((r) => [r.title, r.note, r.href])).toEqual([
      [
        "Robot arms",
        "20 robots; shown here: buildability 50 or more",
        "/explore/robot-arms",
      ],
    ]);
    expect(rows[0].robots).toHaveLength(ROW_SIZE);
    const dog = (score: number | null) =>
      robot("Dog 4", { category: "quadruped", buildability: score });
    expect(typeRows([...robots, dog(60)]).map((r) => r.title)).toEqual([
      "Robot arms",
      "Quadrupeds",
    ]);
    // Four quadrupeds, but only three at 50 or more: no row.
    expect(typeRows([...robots, dog(30)]).map((r) => r.title)).toEqual([
      "Robot arms",
    ]);
    expect(typeRows([...robots, dog(null)]).map((r) => r.title)).toEqual([
      "Robot arms",
    ]);
  });

  it("collections are unchanged: every robot, with real counts, empty ones hidden", () => {
    const links = collectionLinks(robots);
    // Under €200 lists Flimsy and Unscored too (the row does not).
    expect(links).toContainEqual({
      href: "/collections/under-200",
      label: "Under €200",
      count: 4,
    });
    expect(links).toContainEqual({
      href: "/collections/beginner",
      label: "Beginner",
      count: 3,
    });
    expect(links.find((l) => l.label === "From China")).toBeUndefined();
  });
});

// Public beta step 3b (2026-10-14): the label is worked out from the
// repository (src/lib/robots/ai.ts) and joins the labels of the summary.
describe("Works with AI", () => {
  const robots = [
    robot("Duck", { labels: ["works_with_ai"] }),
    robot("Arm", { labels: ["competition", "works_with_ai"] }),
    robot("Plain"),
  ];

  it("is a label filter with its chip, and its own collection page", () => {
    const query = parseExploreQuery({ label: "works_with_ai" });
    expect(query.labels).toEqual(["works_with_ai"]);
    expect(activeFilters(query).map((f) => f.label)).toEqual(["Works with AI"]);
    expect(names(exploreRobots(robots, query))).toEqual(["Arm", "Duck"]);
    expect(catalogueHref(query)).toBe("/collections/works-with-ai");
    expect(collectionByName("works-with-ai")).toMatchObject({
      title: "Robots that work with AI",
      filters: { labels: ["works_with_ai"] },
    });
    expect(
      catalogueHref(
        parseExploreQuery({ label: "works_with_ai", level: "beginner" }),
      ),
    ).toBe("/explore?level=beginner&label=works_with_ai");
  });

  it("its collection is shown only when a robot has the label", () => {
    expect(collectionLinks(robots)).toContainEqual({
      href: "/collections/works-with-ai",
      label: "Works with AI",
      count: 2,
    });
    expect(
      collectionLinks([robot("Plain")]).find(
        (l) => l.label === "Works with AI",
      ),
    ).toBeUndefined();
  });
});

// Collections by origin and by guide language (the owner, 2026-10-15):
// linked only from MIN_ROBOTS robots, the minimum of the type rows.
describe("collections by origin", () => {
  const from = (code: string, n: number) =>
    Array.from({ length: n }, (_, i) =>
      robot(`${code} robot ${i + 1}`, { origin: code }),
    );
  const hrefs = (robots: RobotSummary[]) =>
    collectionLinks(robots).map((l) => l.href);

  it("has the owner's addresses and honest wording", () => {
    expect(MIN_ROBOTS).toBe(4);
    expect(collectionByName("from-japan")).toMatchObject({
      path: "/collections/from-japan",
      short: "From Japan",
      title: "Robots from Japan",
      filters: { origins: ["JP"] },
      min: 4,
    });
    expect(collectionByName("from-south-korea")?.filters).toEqual({
      origins: ["KR"],
    });
    expect(collectionByName("from-united-states")).toMatchObject({
      short: "From the United States",
      title: "Robots from the United States",
    });
    expect(collectionByName("from-turkiye")?.filters).toEqual({
      origins: ["TR"],
    });
    for (const name of ["from-china", "from-japan", "from-hong-kong"]) {
      const description = collectionByName(name)!.description;
      expect(description).toMatch(/organisations and labs based in/);
      expect(description).toMatch(
        /never guesses where an individual maker lives/,
      );
    }
    // Only China has platforms of its own (origin.ts).
    expect(collectionByName("from-china")!.description).toMatch(/Gitee/);
    expect(collectionByName("from-japan")!.description).not.toMatch(/Gitee/);
  });

  it("covers every country origin.ts can name, once, China, Japan and South Korea first", () => {
    const origins = COLLECTIONS.filter((c) => c.filters.origins).map(
      (c) => c.filters.origins!,
    );
    expect(origins.every((o) => o.length === 1)).toBe(true);
    expect(origins.map((o) => o[0]).sort()).toEqual([...KNOWN_ORIGINS].sort());
    expect(origins.slice(0, 3).map((o) => o[0])).toEqual(["CN", "JP", "KR"]);
  });

  it("is linked only from 4 robots of that origin", () => {
    expect(hrefs(from("JP", 3))).not.toContain("/collections/from-japan");
    expect(collectionLinks(from("JP", 4))).toContainEqual({
      href: "/collections/from-japan",
      label: "From Japan",
      count: 4,
    });
    const robots = [
      ...from("CN", 6),
      ...from("HK", 4),
      ...from("KR", 1),
      ...from("US", 3),
      robot("Maker", { origin: null }),
    ];
    expect(hrefs(robots).filter((h) => h.includes("/from-"))).toEqual([
      "/collections/from-china",
      "/collections/from-hong-kong",
    ]);
    expect(
      listedCollections(robots).map((l) => [l.collection.name, l.count]),
    ).toContainEqual(["from-china", 6]);
  });

  it("an Origin filter alone still has its page, linked or not", () => {
    expect(catalogueHref(parseExploreQuery({ origin: "jp" }))).toBe(
      "/collections/from-japan",
    );
    expect(catalogueHref(parseExploreQuery({ origin: "ZZ" }))).toBe(
      "/explore?origin=ZZ",
    );
  });
});

describe("collections by guide language", () => {
  const guides = (language: "zh" | "ja" | "ko", n: number) =>
    Array.from({ length: n }, (_, i) =>
      robot(`${language} robot ${i + 1}`, { guideFrom: language }),
    );
  const hrefs = (robots: RobotSummary[]) =>
    collectionLinks(robots).map((l) => l.href);

  it("has the owner's addresses and says the guides were machine-translated", () => {
    expect(
      COLLECTIONS.filter((c) => c.filters.guideLanguages).map((c) => [
        c.path,
        c.title,
        c.filters.guideLanguages,
        c.min,
      ]),
    ).toEqual([
      ["/collections/guides-in-chinese", "Guides in Chinese", ["zh"], 4],
      ["/collections/guides-in-japanese", "Guides in Japanese", ["ja"], 4],
      ["/collections/guides-in-korean", "Guides in Korean", ["ko"], 4],
    ]);
    expect(collectionByName("guides-in-japanese")!.description).toBe(
      "Robots whose guide was written in Japanese, machine-translated into English by Robotheca, with a link to the original in Japanese on each robot page.",
    );
  });

  it("is a filter with its chip and its page", () => {
    const query = parseExploreQuery({ guide: ["ja", "fr", "ja"] });
    expect(query.guideLanguages).toEqual(["ja"]);
    expect(activeFilters(query).map((f) => f.label)).toEqual([
      "Guide translated from Japanese",
    ]);
    expect(catalogueHref(query)).toBe("/collections/guides-in-japanese");
    expect(
      catalogueHref(parseExploreQuery({ guide: "zh", category: "arm" })),
    ).toBe("/explore?category=arm&guide=zh");
    const robots = [...guides("ja", 2), ...guides("zh", 1), robot("Plain")];
    expect(names(exploreRobots(robots, query))).toEqual([
      "ja robot 1",
      "ja robot 2",
    ]);
  });

  it("holds only robots whose translated guide is shown, linked from 4", () => {
    // guideFrom is null for a guide without a license (never shown or
    // translated), in English, or not translated yet: never listed.
    const robots = [
      ...guides("zh", 5),
      ...guides("ja", 3),
      robot("Hidden", { guideFrom: null, noLicense: true }),
    ];
    expect(hrefs(robots)).toContain("/collections/guides-in-chinese");
    expect(hrefs(robots)).not.toContain("/collections/guides-in-japanese");
    expect(hrefs(robots)).not.toContain("/collections/guides-in-korean");
    expect(hrefs([...robots, ...guides("ja", 4).slice(3)])).toContain(
      "/collections/guides-in-japanese",
    );
    expect(
      collectionLinks(robots).find((l) => l.label === "Guides in Chinese")
        ?.count,
    ).toBe(5);
  });

  it("a collection below its minimum is not indexed; its page still answers", () => {
    const japanese = collectionByName("guides-in-japanese")!;
    const meta = (total: number) =>
      catalogueMetadata({
        query: scopeQuery(japanese),
        scope: japanese,
        title: japanese.title,
        description: "d",
        total,
      });
    expect(meta(3).robots).toEqual({ index: false, follow: true });
    expect(meta(3).alternates).toEqual({
      canonical: "/collections/guides-in-japanese",
    });
    expect(meta(4).robots).toBeUndefined();
    // Collections of one robot and category pages as before.
    const beginner = collectionByName("beginner")!;
    expect(
      catalogueMetadata({
        query: scopeQuery(beginner),
        scope: beginner,
        title: beginner.title,
        description: "d",
        total: 1,
      }).robots,
    ).toBeUndefined();
  });
});
