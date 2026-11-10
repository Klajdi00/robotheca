// Ready copies of the catalogue pages (track C item 3, ready for a traffic
// spike): the plain address of Explore, its type pages, Collections and
// each collection, Software, AI models, What's new, Press and Numbers is
// served from a copy made on its first visit and kept 5 minutes, as robot
// pages and the home page are (docs/load-tests/2026-10-28.md: pages made at
// each visit were 3 to 5 times slower under load). A page with filters,
// a search, a sort or a page number in its address is still made at each
// visit: those combinations are endless, and copies of them would fill the
// server's disk.
//
// next.config.ts reads this file, so it imports nothing: the names below
// are checked against the site's own lists by a unit test
// (tests/unit/ready-copies.test.ts).

/** The address part that holds every copy, as the home page's "latest". */
export const READY_COPY = "latest";
export const READY_ROOT = `/ready/${READY_COPY}`;

/** Explore's query keys (parseExploreQuery in src/lib/robots/explore.ts). */
export const EXPLORE_QUERY_KEYS = [
  "q",
  "part",
  "category",
  "level",
  "build",
  "label",
  "sensor",
  "origin",
  "guide",
  "photo",
  "printable",
  "commercial",
  "urdf",
  "finished",
  "english",
  "open",
  "max",
  "unpriced",
  "sort",
  "view",
  "page",
] as const;

/** The software catalogues' keys (parseSoftwareQuery, lib/software/public.ts). */
export const SOFTWARE_QUERY_KEYS = [
  "q",
  "category",
  "difficulty",
  "commercial",
  "maintained",
  "sort",
  "page",
] as const;

/** The type pages' names (CATEGORY_SLUGS in src/lib/robots/explore.ts). */
export const CATEGORY_PAGE_NAMES = [
  "robot-arms",
  "wheeled",
  "humanoids",
  "quadrupeds",
  "hexapods",
  "drones",
  "self-driving",
  "home",
  "other",
] as const;

/** The collections' names (COLLECTIONS in src/lib/robots/collections.ts). */
export const COLLECTION_PAGE_NAMES = [
  "ready-to-build",
  "beginner",
  "under-200",
  "3d-printable",
  "with-3d-model",
  "commercial-use",
  "guide-in-english",
  "guides-in-chinese",
  "guides-in-japanese",
  "guides-in-korean",
  "works-with-ai",
  "runs-on-nvidia-jetson",
  "from-china",
  "from-japan",
  "from-south-korea",
  "from-australia",
  "from-austria",
  "from-belgium",
  "from-brazil",
  "from-canada",
  "from-croatia",
  "from-czechia",
  "from-denmark",
  "from-finland",
  "from-france",
  "from-germany",
  "from-greece",
  "from-hong-kong",
  "from-hungary",
  "from-india",
  "from-indonesia",
  "from-ireland",
  "from-israel",
  "from-italy",
  "from-malaysia",
  "from-mexico",
  "from-netherlands",
  "from-new-zealand",
  "from-norway",
  "from-poland",
  "from-portugal",
  "from-romania",
  "from-russia",
  "from-singapore",
  "from-spain",
  "from-sweden",
  "from-switzerland",
  "from-taiwan",
  "from-thailand",
  "from-turkiye",
  "from-ukraine",
  "from-united-kingdom",
  "from-united-states",
  "from-vietnam",
  "competition-robots",
  "work-in-progress",
] as const;

/** Pages with no query of their own: always served from their copy. */
const PLAIN_PAGES = ["/collections", "/whats-new", "/press", "/numbers"];

interface Rewrite {
  source: string;
  destination: string;
  missing?: Array<{ type: "query"; key: string }>;
}

const missing = (keys: readonly string[]) =>
  keys.map((key) => ({ type: "query" as const, key }));

/** "a|b|c" for a path parameter, the names being plain [a-z0-9-]. */
const oneOf = (names: readonly string[]) => names.join("|");

/**
 * next.config.ts's rewrites. A query key that is not the page's own (a
 * campaign tag such as utm_source) still gets the copy.
 */
export function readyCopyRewrites(): Rewrite[] {
  return [
    {
      source: "/explore",
      destination: `${READY_ROOT}/explore`,
      missing: missing(EXPLORE_QUERY_KEYS),
    },
    {
      source: `/explore/:category(${oneOf(CATEGORY_PAGE_NAMES)})`,
      destination: `${READY_ROOT}/explore/:category`,
      missing: missing(EXPLORE_QUERY_KEYS),
    },
    {
      source: `/collections/:name(${oneOf(COLLECTION_PAGE_NAMES)})`,
      destination: `${READY_ROOT}/collections/:name`,
      missing: missing(EXPLORE_QUERY_KEYS),
    },
    {
      source: "/software",
      destination: `${READY_ROOT}/software`,
      missing: missing(SOFTWARE_QUERY_KEYS),
    },
    {
      source: "/ai-models",
      destination: `${READY_ROOT}/ai-models`,
      missing: missing(SOFTWARE_QUERY_KEYS),
    },
    ...PLAIN_PAGES.map((path) => ({
      source: path,
      destination: `${READY_ROOT}${path}`,
    })),
  ];
}

/**
 * The copy behind a public address, or null: the site's actions refresh
 * it with the page (src/lib/cache/revalidate.ts).
 */
export function readyCopyOf(path: string): string | null {
  const [, first, second, ...rest] = path.split("/");
  if (rest.length > 0 || path.includes("?")) return null;
  const top = `/${first}`;
  if (second === undefined) {
    return ["/explore", "/software", "/ai-models", ...PLAIN_PAGES].includes(top)
      ? `${READY_ROOT}${top}`
      : null;
  }
  const names: readonly string[] =
    top === "/explore"
      ? CATEGORY_PAGE_NAMES
      : top === "/collections"
        ? COLLECTION_PAGE_NAMES
        : [];
  return names.includes(second) ? `${READY_ROOT}${top}/${second}` : null;
}
