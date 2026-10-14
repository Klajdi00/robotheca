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
  narrowLinks,
  scopeOf,
  scopeQuery,
  typeLinks,
} from "@/lib/robots/collections";
import { ROW_SIZE, themedRows, typeRows } from "@/lib/robots/home-rows";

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
  hasUrdf: false,
  commercialUse: "YES",
  cost: null,
  costEur: null,
  image: null,
  createdAt: new Date("2026-10-04"),
  labels: [],
  noLicense: false,
  photoWithheld: false,
  openSource: true,
  englishGuide: true,
  buildability: null,
  unfinished: false,
  origin: null,
  ...extra,
});

const photo = { src: "/p.jpg", alt: "" };
const names = (robots: RobotSummary[]) => robots.map((r) => r.name);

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
      buildability: 40,
      costEur: 150,
      createdAt: new Date("2026-01-01"),
    }),
    robot("Cheap", { category: "drone", costEur: 90, difficulty: "advanced" }),
    ...Array.from({ length: 3 }, (_, i) =>
      robot(`Dog ${i + 1}`, { category: "quadruped" }),
    ),
  ];

  it("themed rows hold at most 8 robots, and no robot twice in the first three", () => {
    const rows = themedRows(robots);
    expect(rows.map((r) => r.title)).toEqual([
      "Featured",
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
    // New: the newest of the others.
    expect(rows[1].robots[0].name).toBe("Arm 12");
    // Easiest to build: beginner first.
    expect(rows[2].robots[0].name).toBe("Kiwi");
    // Under €200: the cheapest first, photo or not.
    expect(names(rows[4].robots)).toEqual(["Cheap", "Kiwi"]);
    expect(rows[4].href).toBe("/collections/under-200");
    expect(rows[3].note).toBe("Robots marked beginner (1 robot so far)");
  });

  it("empty rows are left out", () => {
    const rows = themedRows([robot("Lonely")]);
    expect(rows).toEqual([]);
  });

  it("one row per type with 4 robots or more, the largest first", () => {
    const rows = typeRows(robots);
    expect(rows.map((r) => [r.title, r.note, r.href])).toEqual([
      ["Robot arms", "20 robots", "/explore/robot-arms"],
    ]);
    expect(rows[0].robots).toHaveLength(ROW_SIZE);
    const more = [...robots, robot("Dog 4", { category: "quadruped" })];
    expect(typeRows(more).map((r) => r.title)).toEqual([
      "Robot arms",
      "Quadrupeds",
    ]);
  });

  it("collections show their real counts, empty ones hidden", () => {
    const links = collectionLinks(robots);
    expect(links).toContainEqual({
      href: "/collections/under-200",
      label: "Under €200",
      count: 2,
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
