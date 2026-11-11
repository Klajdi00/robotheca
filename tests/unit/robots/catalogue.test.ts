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
  originCollectionDescription,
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
import { PERSON_ORIGINS_LIVE } from "@/lib/robots/origin-person";
import {
  cheapestRobot,
  collectionTiles,
  heroRobots,
  HOME_FLOOR,
  HOME_PHOTOS,
  homeLists,
  LIST_SIZE,
  READY_SHOWN,
  readyRobots,
  scopePhotos,
  TILE_COLLECTIONS,
  TILE_FLOOR,
  typeTiles,
} from "@/lib/robots/home-rows";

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
  sensors: [],
  noLicense: false,
  noCost: false,
  noBuildPhoto: false,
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

describe("the sensor filter (item 22.17)", () => {
  it("keeps the robots with every sensor asked for, and says so", () => {
    const robots = [
      robot("Rover", { sensors: ["lidar", "imu"] }),
      robot("Balancer", { sensors: ["imu"] }),
      robot("Arm"),
    ];
    const query = parseExploreQuery({ sensor: ["lidar", "imu", "radar"] });
    expect(query.sensors).toEqual(["lidar", "imu"]);
    expect(exploreRobots(robots, query).map((r) => r.name)).toEqual(["Rover"]);
    expect(
      exploreRobots(robots, parseExploreQuery({ q: "imu" })).map((r) => r.name),
    ).toEqual(["Balancer", "Rover"]);
    expect(activeFilters(query).map((f) => f.label)).toEqual(["Lidar", "IMU"]);
    expect(exploreHref(query)).toBe("/explore?sensor=lidar&sensor=imu");
  });
});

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
    // A 3D render or no picture: no proof that someone built it (2026-10-30).
    robot("Render only", { buildability: 92, noBuildPhoto: true }),
  ];
  const shown = (params: Record<string, string | string[]>) =>
    names(exploreRobots(robots, parseExploreQuery(params)));

  it("Ready to build needs a license, a finished design and a build photo", () => {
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

describe("the home page (the redesign's step 3)", () => {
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
    // Under the floor, or not scored yet: never shown, though they would
    // come first in some lists.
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
      robot(`Dog ${i + 1}`, {
        category: "quadruped",
        buildability: 60 + i,
        image: i === 0 ? photo : null,
      }),
    ),
  ];

  it("six photos: one robot of each type first, the best documented first, a photo and the floor", () => {
    const six = heroRobots(robots);
    expect(names(six)).toEqual([
      "Arm 20",
      "Dog 1",
      "Kiwi",
      "Arm 19",
      "Arm 18",
      "Arm 17",
    ]);
    for (const r of six) {
      expect(r.image).not.toBeNull();
      expect(r.buildability!).toBeGreaterThanOrEqual(HOME_FLOOR);
    }
    expect(HOME_PHOTOS).toBe(6);
  });

  it("a real photo before a 3D render: a render only when nothing else fits (the owner, 2026-10-29)", () => {
    const render = { ...photo, render: true };
    const list = [
      robot("Rendered", {
        category: "other",
        buildability: 100,
        image: render,
      }),
      robot("Photo arm", { buildability: 70, image: photo }),
      robot("Photo dog", {
        category: "quadruped",
        buildability: 60,
        image: photo,
      }),
    ];
    // Three robots for six places: the render comes last.
    expect(names(heroRobots(list))).toEqual([
      "Photo arm",
      "Photo dog",
      "Rendered",
    ]);
    // Six photos already: no render.
    const photos = Array.from({ length: 6 }, (_, i) =>
      robot(`Arm ${i}`, { buildability: 60 + i, image: photo }),
    );
    expect(names(heroRobots([...list, ...photos]))).not.toContain("Rendered");
    // A type's thumbnail takes a photo before a better scored render.
    const others = typeTiles([
      ...list,
      robot("Photo other", {
        category: "other",
        buildability: 55,
        image: photo,
      }),
    ]).find((t) => t.label === "Other robots")!;
    expect(others.image).toBe(photo);
  });

  it("the admin's featured robot is the first photo, and only once (the owner, 2026-10-28)", () => {
    const six = heroRobots(robots, "kiwi");
    expect(names(six)).toEqual([
      "Kiwi",
      "Arm 20",
      "Dog 1",
      "Arm 19",
      "Arm 18",
      "Arm 17",
    ]);
    // A pick that is not in the list (unpublished since): no gap.
    expect(names(heroRobots(robots, "gone"))[0]).toBe("Arm 20");
  });

  it("Ready to build: only robots with the label, the best first", () => {
    const priced = (name: string, score: number, extra = {}) =>
      robot(name, { buildability: score, ...extra });
    const list = readyRobots([
      priced("Good", 85),
      priced("Better", 92),
      priced("No license", 95, { noLicense: true }),
      priced("Unfinished", 95, { unfinished: true }),
      priced("No cost", 95, { noCost: true }),
      priced("Almost", 79),
    ]);
    expect(names(list)).toEqual(["Better", "Good"]);
    expect(READY_SHOWN).toBe(10);
  });

  it("one line per type with its count and the best photo of the type", () => {
    const tiles = typeTiles(robots);
    expect(tiles.map((t) => [t.label, t.count, t.href])).toEqual([
      ["Robot arms", 20, "/explore/robot-arms"],
      ["Quadrupeds", 3, "/explore/quadrupeds"],
      ["Wheeled robots", 3, "/explore/wheeled"],
      ["Drones", 1, "/explore/drones"],
    ]);
    // The drone has no photo: a grey plate, never another type's photo.
    expect(tiles.find((t) => t.label === "Drones")!.image).toBeNull();
    expect(tiles.find((t) => t.label === "Quadrupeds")!.image).toBe(photo);
  });

  it("From the cheapest whole-robot cost above the floor", () => {
    const usd = (amount: number) => ({
      amount,
      currency: "USD",
      source: "readme" as const,
    });
    const list = [
      robot("Range", {
        buildability: 60,
        costEur: 10,
        cost: { ...usd(30), min: 10 },
      }),
      robot("Bound", {
        buildability: 60,
        costEur: 12,
        cost: { ...usd(14), under: true },
      }),
      robot("Part", {
        buildability: 60,
        costEur: 14,
        cost: { ...usd(16), partial: true },
      }),
      robot("Without", {
        buildability: 60,
        costEur: 20,
        cost: { ...usd(22), leavesOut: "without the Raspberry Pi" },
      }),
      robot("Low", { buildability: 40, costEur: 5, cost: usd(6) }),
      robot("Fair", { buildability: 60, costEur: 40, cost: usd(45) }),
      robot("Dear", { buildability: 90, costEur: 400, cost: usd(450) }),
    ] as RobotSummary[];
    expect(cheapestRobot(list)?.name).toBe("Fair");
    expect(cheapestRobot([robot("Unpriced", { buildability: 90 })])).toBeNull();
  });

  describe("the dated lists (2026-10-16), robots only (2026-10-29)", () => {
    const NOW = new Date("2026-10-16T12:00:00Z");
    const day = (n: number) => new Date(NOW.getTime() - n * 86_400_000);
    const good = (name: string, extra: Partial<RobotSummary> = {}) =>
      robot(name, {
        buildability: 60,
        createdAt: day(30),
        image: photo,
        ...extra,
      });
    const lines = (list?: { robots: RobotSummary[] }) =>
      names(list?.robots ?? []);

    it("Trending this week: the most new GitHub stars, no count shown, at most 5", () => {
      const lists = homeLists(
        [
          good("Calm", { starsThisWeek: 0 }),
          good("Hot", { starsThisWeek: 120 }),
          good("Warm", { starsThisWeek: 15 }),
          good("Mild", { starsThisWeek: 3 }),
          good("Low", { starsThisWeek: 900, buildability: 40 }),
          good("Unknown", { starsThisWeek: null }),
          // No photo Robotheca may show: left out of the photo rows.
          good("Unseen", { starsThisWeek: 500, image: null }),
        ],
        NOW,
      );
      const trending = lists.find((l) => l.id === "trending");
      expect(lines(trending)).toEqual(["Hot", "Warm", "Mild"]);
      expect(trending!.note).not.toMatch(/\d+ stars/);
      // Fewer than 3: left out.
      expect(
        homeLists([good("Hot", { starsThisWeek: 1 })], NOW).map((l) => l.id),
      ).not.toContain("trending");
      expect(
        homeLists(
          Array.from({ length: 8 }, (_, i) =>
            good(`Star ${i}`, { starsThisWeek: 10 + i }),
          ),
          NOW,
        ).find((l) => l.id === "trending")!.robots,
      ).toHaveLength(LIST_SIZE);
      expect(LIST_SIZE).toBe(5);
    });

    it("New this week, or else the latest robots added", () => {
      const week = [
        good("Monday", { createdAt: day(4) }),
        good("Tuesday", { createdAt: day(3) }),
        good("Today", { createdAt: day(0) }),
        good("Old", { createdAt: day(20) }),
        good("Thin", { createdAt: day(1), buildability: 30 }),
      ];
      const fresh = homeLists(week, NOW).find((l) => l.id === "new")!;
      expect(fresh.title).toBe("New this week");
      expect(lines(fresh)).toEqual(["Today", "Tuesday", "Monday"]);
      // Fewer than 3 this week: the latest robots added.
      const quiet = homeLists(
        [good("Today", { createdAt: day(0) }), good("Old")],
        NOW,
      ).find((l) => l.id === "new")!;
      expect(quiet.title).toBe("New on Robotheca");
      expect(lines(quiet)).toEqual(["Today", "Old"]);
      // Nothing above the floor: no list at all.
      expect(homeLists([good("Thin", { buildability: 10 })], NOW)).toEqual([]);
    });
  });

  describe("the collection tiles (the owner, 2026-10-29)", () => {
    const still = (n: number) => ({ src: `/p${n}.jpg`, alt: "" });
    const video = { src: "/g.gif", alt: "", video: { src: "/g.mp4" } };
    const tileRobots = [
      robot("Easy A", {
        difficulty: "beginner",
        buildability: 90,
        image: still(1),
      }),
      robot("Easy B", {
        difficulty: "beginner",
        buildability: 88,
        image: still(2),
        costEur: 150,
      }),
      robot("Easy C", {
        difficulty: "beginner",
        buildability: 82,
        image: still(3),
        costEur: 120,
      }),
      robot("Easy D", {
        difficulty: "beginner",
        buildability: 85,
        image: still(4),
      }),
      robot("Moving", {
        difficulty: "beginner",
        buildability: 99,
        image: video as unknown as RobotSummary["image"],
      }),
      robot("Thin", {
        difficulty: "beginner",
        buildability: 79,
        image: still(5),
      }),
      robot("Hidden photo", { difficulty: "beginner", buildability: 95 }),
      robot("From China", { origin: "CN", buildability: 60 }),
    ];

    it("tiles in their order, with real counts; Ready to build and origins are not tiles", () => {
      const { tiles, others } = collectionTiles(tileRobots);
      expect(tiles.map((t) => [t.label, t.count])).toEqual([
        ["Beginner", 7],
        ["Under €200", 2],
        ["Commercial use allowed", 8],
      ]);
      expect(tiles.map((t) => t.href)).toContain("/collections/beginner");
      expect(others.map((o) => o.label)).not.toContain("Ready to build");
      expect(others.map((o) => o.label)).toContain("Guide in English");
      for (const t of tiles) {
        expect(TILE_COLLECTIONS).toContain(t.href.split("/").pop());
      }
    });

    it("a photo each: a still photo above TILE_FLOOR, the best first, a robot no other tile shows", () => {
      const { tiles } = collectionTiles(tileRobots);
      const pictured = (label: string, list = tiles) =>
        list.find((t) => t.label === label)!.pictured.name;
      // The smallest collection chooses first; no video, nothing under
      // TILE_FLOOR, no robot without a photo.
      expect(pictured("Under €200")).toBe("Easy B");
      expect(pictured("Beginner")).toBe("Easy A");
      expect(pictured("Commercial use allowed")).toBe("Easy D");
      expect(TILE_FLOOR).toBe(80);
      // A robot beside the headline is pictured only when no other can be.
      const { tiles: withShown } = collectionTiles(
        tileRobots,
        tileRobots.filter((r) => r.name === "Easy A"),
      );
      expect(pictured("Beginner", withShown)).toBe("Easy D");
      expect(pictured("Commercial use allowed", withShown)).toBe("Easy C");
      const { tiles: allShown } = collectionTiles(tileRobots, tileRobots);
      expect(pictured("Beginner", allShown)).toBe("Easy A");
    });

    it("never the same robot in two tiles: a collection left without one is a link", () => {
      const { tiles, others } = collectionTiles([
        robot("Only", {
          difficulty: "beginner",
          buildability: 90,
          image: still(1),
          costEur: 100,
        }),
      ]);
      // Three collections of one robot: the first by name pictures it.
      expect(tiles.map((t) => [t.label, t.pictured.name])).toEqual([
        ["Beginner", "Only"],
      ]);
      expect(others.map((o) => o.label)).toEqual(
        expect.arrayContaining(["Under €200", "Commercial use allowed"]),
      );
    });

    it("never the same photo or name twice; a collection without a photo is a link", () => {
      const { tiles, others } = collectionTiles([
        robot("Duck", {
          buildability: 90,
          image: still(1),
          costEur: 100,
        }),
        // A fork with its original's photo, and one with its name.
        robot("Duck fork", {
          difficulty: "beginner",
          buildability: 85,
          image: still(1),
        }),
        robot("DUCK", {
          slug: "duck-2",
          difficulty: "beginner",
          buildability: 80,
          image: still(2),
        }),
        robot("Gear", {
          difficulty: "beginner",
          buildability: 82,
          image: still(3),
        }),
        robot("Fighter", { labels: ["competition"], buildability: 95 }),
      ]);
      const pictured = (label: string) =>
        tiles.find((t) => t.label === label)!.pictured.name;
      expect(pictured("Under €200")).toBe("Duck");
      expect(pictured("Beginner")).toBe("Gear");
      expect(tiles.map((t) => t.label)).not.toContain("Competition robots");
      expect(others).toContainEqual({
        href: "/collections/competition-robots",
        label: "Competition robots",
        count: 1,
      });
    });
  });

  it("collections are unchanged: every robot, with real counts, empty ones hidden", () => {
    const links = collectionLinks(robots);
    // Under €200 lists Flimsy and Unscored too.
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

  it("says makers too once a person's stated country counts (the owner's words, 2026-11-11)", () => {
    expect(originCollectionDescription("JP", "Japan", true)).toBe(
      "Robots from makers, labs and organisations based in Japan, from the location they state themselves. Robotheca never guesses where a maker lives.",
    );
    expect(originCollectionDescription("CN", "China", true)).toBe(
      "Robots from makers, labs and organisations based in China, from the location they state themselves, or on a platform based there, such as Gitee. Robotheca never guesses where a maker lives.",
    );
    // Until then, the pages say what is true today.
    expect(originCollectionDescription("JP", "Japan", false)).toBe(
      "Robots published by organisations and labs based in Japan, from the location they state. Robotheca never guesses where an individual maker lives.",
    );
    expect(collectionByName("from-japan")!.description).toBe(
      originCollectionDescription("JP", "Japan", PERSON_ORIGINS_LIVE),
    );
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

// The cards of /collections (item 22.10, the owner's choice 2A of
// 2026-11-08): the collection tiles' photo rule, across the whole page.
describe("the photos of the Collections page", () => {
  const still = (n: number) => ({ src: `/c${n}.jpg`, alt: "" });
  const beginner = collectionByName("beginner")!;
  const arms = categoryScope("arm");
  const rovers = categoryScope("rover");

  it("a still photo above TILE_FLOOR, the best first, never twice", () => {
    const photos = scopePhotos(
      [
        robot("Arm A", {
          difficulty: "beginner",
          buildability: 95,
          image: still(1),
        }),
        robot("Arm B", { buildability: 85, image: still(2) }),
        robot("Arm thin", { buildability: 79, image: still(3) }),
        robot("Arm moving", {
          buildability: 99,
          image: {
            src: "/g.gif",
            alt: "",
            video: { src: "/g.mp4" },
          } as unknown as RobotSummary["image"],
        }),
        robot("Rover hidden", { category: "rover", buildability: 90 }),
      ],
      [beginner, arms, rovers],
    );
    // "Beginner" holds one robot and chooses first; the arms take the next.
    expect(photos.get(beginner.path)?.name).toBe("Arm A");
    expect(photos.get(arms.path)?.name).toBe("Arm B");
    // No photo it may show: the card goes without.
    expect(photos.has(rovers.path)).toBe(false);
  });

  it("never the same photo or name on two cards", () => {
    const photos = scopePhotos(
      [
        robot("Duck", {
          difficulty: "beginner",
          buildability: 90,
          image: still(1),
        }),
        robot("Duck copy", { buildability: 88, image: still(1) }),
        robot("duck", { buildability: 87, image: still(2) }),
      ],
      [beginner, arms],
    );
    expect(photos.get(beginner.path)?.name).toBe("Duck");
    expect(photos.has(arms.path)).toBe(false);
  });
});
