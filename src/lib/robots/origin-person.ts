import { originsNamed } from "./origin";

// A person's stated location as a robot's origin (the owner, 2026-11-10):
// the location a person writes on their GitHub profile counts **only when
// it clearly names one country** ("Nara, Japan" → JP). Never guessed from
// a name or a language. A bare city ("Tokyo"), a region ("California"),
// two places ("Japan / USA") or anything else ("Earth") is not counted in
// this first version: the dry run lists those for the owner
// (scripts/origin-people.ts). Creators correct it themselves
// (docs/tracks/a-standard.md, "The stated location"). Pure: no database,
// no network.

/** ISO 3166-1 alpha-2, the officially assigned codes (249). */
const ISO_CODES =
  "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW".split(
    " ",
  );

/** Every code the rule can give: ISO's, and Kosovo's code in common use. */
export const PERSON_ORIGIN_CODES: readonly string[] = [...ISO_CODES, "XK"];

/**
 * Other ways people write a country: short and older names, and the
 * country's name in its own language. Each names exactly one country.
 */
const ALIASES: Array<[string, string]> = [
  ["usa", "US"],
  ["united states of america", "US"],
  ["uk", "GB"],
  ["great britain", "GB"],
  ["britain", "GB"],
  ["england", "GB"],
  ["scotland", "GB"],
  ["wales", "GB"],
  ["northern ireland", "GB"],
  ["uae", "AE"],
  ["korea", "KR"],
  ["republic of korea", "KR"],
  ["dprk", "KP"],
  ["prc", "CN"],
  ["peoples republic of china", "CN"],
  ["hong kong", "HK"],
  ["hksar", "HK"],
  ["macau", "MO"],
  ["macao", "MO"],
  ["russian federation", "RU"],
  ["turkey", "TR"],
  ["czech republic", "CZ"],
  ["viet nam", "VN"],
  ["myanmar", "MM"],
  ["burma", "MM"],
  ["ivory coast", "CI"],
  ["cabo verde", "CV"],
  ["east timor", "TL"],
  ["swaziland", "SZ"],
  ["palestine", "PS"],
  ["democratic republic of the congo", "CD"],
  ["dr congo", "CD"],
  ["republic of the congo", "CG"],
  ["the gambia", "GM"],
  ["bosnia", "BA"],
  ["the bahamas", "BS"],
  // In the country's own language.
  ["deutschland", "DE"],
  ["españa", "ES"],
  ["italia", "IT"],
  ["brasil", "BR"],
  ["méxico", "MX"],
  ["nederland", "NL"],
  ["belgië", "BE"],
  ["belgique", "BE"],
  ["österreich", "AT"],
  ["schweiz", "CH"],
  ["suisse", "CH"],
  ["svizzera", "CH"],
  ["sverige", "SE"],
  ["norge", "NO"],
  ["danmark", "DK"],
  ["suomi", "FI"],
  ["polska", "PL"],
  ["česko", "CZ"],
  ["magyarország", "HU"],
  ["românia", "RO"],
  ["ελλάδα", "GR"],
  ["россия", "RU"],
  ["україна", "UA"],
  ["türkiye", "TR"],
  ["日本", "JP"],
  ["中国", "CN"],
  ["中國", "CN"],
  ["한국", "KR"],
  ["대한민국", "KR"],
  ["台湾", "TW"],
  ["台灣", "TW"],
  ["臺灣", "TW"],
  ["香港", "HK"],
  ["việt nam", "VN"],
  ["ประเทศไทย", "TH"],
  ["भारत", "IN"],
];

/**
 * US states by name: a region, not a country. Georgia is not here: the
 * word also names a country, so it is never counted either way.
 */
const US_STATES = [
  "alabama",
  "alaska",
  "arizona",
  "arkansas",
  "california",
  "colorado",
  "connecticut",
  "delaware",
  "florida",
  "hawaii",
  "idaho",
  "illinois",
  "indiana",
  "iowa",
  "kansas",
  "kentucky",
  "louisiana",
  "maine",
  "maryland",
  "massachusetts",
  "michigan",
  "minnesota",
  "mississippi",
  "missouri",
  "montana",
  "nebraska",
  "nevada",
  "new hampshire",
  "new jersey",
  "new mexico",
  "new york",
  "north carolina",
  "north dakota",
  "ohio",
  "oklahoma",
  "oregon",
  "pennsylvania",
  "rhode island",
  "south carolina",
  "south dakota",
  "tennessee",
  "texas",
  "utah",
  "vermont",
  "virginia",
  "washington",
  "west virginia",
  "wisconsin",
  "wyoming",
  "district of columbia",
];

/**
 * Words that could be read as a country and do not clearly name one:
 * Georgia (the country or the US state), Congo (two countries), "Republic
 * of China", America (a continent), Jersey (the island or New Jersey).
 * They are taken out of the text so nothing shorter is read inside them.
 */
const AMBIGUOUS = [
  "georgia",
  "congo",
  "republic of china",
  "america",
  "jersey",
];

/** Lower case, accents and punctuation gone, single spaces. */
function normalise(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[.'’`]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** Scripts written without spaces: a name there is found anywhere. */
const NO_SPACES =
  /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}]/u;

type Kind = { country: string } | "state" | "ambiguous";
interface Name {
  text: string;
  kind: Kind;
}

let names: Name[] | null = null;

/** Every name the rule knows, the longest first. */
function allNames(): Name[] {
  if (names) return names;
  const english = new Intl.DisplayNames(["en"], {
    type: "region",
    fallback: "none",
  });
  const byText = new Map<string, Kind>();
  const add = (text: string, kind: Kind) => {
    const key = normalise(text);
    if (key && !byText.has(key)) byText.set(key, kind);
  };
  // Not countries first, so "Georgia" or "Jersey" is never read as one.
  for (const word of AMBIGUOUS) add(word, "ambiguous");
  for (const state of US_STATES) add(state, "state");
  for (const [text, code] of ALIASES) add(text, { country: code });
  for (const code of PERSON_ORIGIN_CODES) {
    const name = english.of(code);
    if (!name) continue;
    add(name, { country: code });
    // "Bosnia & Herzegovina", "St. Lucia", "Myanmar (Burma)".
    if (name.includes("&")) {
      add(name.replace(/&/g, "and"), { country: code });
    }
    if (/\bSt\. /.test(name)) {
      add(name.replace(/\bSt\. /g, "Saint "), { country: code });
    }
  }
  names = [...byText].map(([text, kind]) => ({ text, kind }));
  names.sort((a, b) => b.text.length - a.text.length);
  return names;
}

export type PersonOrigin =
  /** The location clearly names one country. */
  | { country: string }
  /** No location stated. */
  | { country: null; why: "empty" }
  /** Two countries, or a country and a place of another one. */
  | { country: null; why: "several"; named: string[] }
  /**
   * A city or a region our lists know, and no country named: not counted
   * in this version. `suggests` is that place's country, for the owner.
   */
  | { country: null; why: "place"; suggests: string }
  /** Anything else: "Earth", "Remote", an ambiguous name, a place unknown. */
  | { country: null; why: "unclear" };

/**
 * The country a person's stated location names, only when it names one
 * and nothing in it points elsewhere.
 */
export function originFromPersonLocation(
  location: string | null | undefined,
): PersonOrigin {
  if (!location?.trim()) return { country: null, why: "empty" };
  const countries = new Set<string>();
  let text = ` ${normalise(location)} `;
  let state = false;
  let ambiguous = false;
  let taken = false;
  for (const name of allNames()) {
    const spaced = !NO_SPACES.test(name.text);
    const needle = spaced ? ` ${name.text} ` : name.text;
    let found = false;
    while (text.includes(needle)) {
      // Taken out, so a shorter name is never read inside a longer one
      // ("Guinea" in "Papua New Guinea", "Mexico" in "New Mexico").
      text = text.replace(needle, " | ");
      found = true;
    }
    if (!found) continue;
    taken = true;
    if (name.kind === "state") state = true;
    else if (name.kind === "ambiguous") ambiguous = true;
    else countries.add(name.kind.country);
  }

  // "US" counts only in capitals (never the word "us"), with its dots
  // too, and not inside a name already read ("U.S. Virgin Islands").
  if (
    text.includes(" us ") &&
    /(^|[^\p{L}])US($|[^\p{L}])/u.test(location.replace(/\./g, ""))
  ) {
    countries.add("US");
  }

  // Hong Kong (the owner, 2026-11-11): a location that names Hong Kong is
  // Hong Kong, with or without "SAR" or "China" beside it ("Hong Kong,
  // China", "中国香港"). Another place named with it (a mainland city)
  // still makes two.
  if (countries.has("HK")) countries.delete("CN");

  // What the city list says (src/lib/robots/origin.ts), to catch a place
  // of another country beside the one named: "Paris, Texas, USA". Read in
  // what is left once the names above are taken out, so that list never
  // reads "Ireland" inside "Northern Ireland".
  const places = new Set(originsNamed(taken ? text : location));
  if (state) places.add("US");

  if (countries.size > 1) {
    return { country: null, why: "several", named: [...countries].sort() };
  }
  if (countries.size === 1) {
    const [country] = countries;
    const others = [...places].filter((code) => code !== country);
    return others.length > 0
      ? { country: null, why: "several", named: [country, ...others].sort() }
      : { country };
  }
  if (places.size > 1) {
    return { country: null, why: "several", named: [...places].sort() };
  }
  // "Athens, Georgia": the city list would say Greece. No suggestion.
  if (places.size === 1 && !ambiguous) {
    return { country: null, why: "place", suggests: [...places][0] };
  }
  return { country: null, why: "unclear" };
}

/**
 * Off until the first origins from people's profiles are written on the
 * live data (the owner, 2026-11-11). One switch for the three things that
 * go live together, never one without the others: the "Robots from
 * <country>" pages' new sentence (collections.ts), /privacy's paragraph on
 * a robot's origin (#origin), and `--write` in scripts/origin-people.ts,
 * which refuses while this is false. Turned on by the lead in the deploy
 * the owner chooses, with /privacy's date set to that day.
 */
export const PERSON_ORIGINS_LIVE = false;

/** What is stored as the origin's source: never the person's own words. */
export const PERSON_ORIGIN_SOURCE =
  "A person's GitHub profile location names this country";

export interface PersonRobot {
  slug: string;
  /** The repository owner's GitHub login. */
  sourceOwner: string;
}

export interface OwnerProfile {
  /** "User", "Organization", or "Missing" for an account that is gone. */
  type: string;
  location: string | null;
}

export interface PersonOriginPlan {
  /** Robots whose origin would be set, with the country. */
  set: Array<{
    slug: string;
    login: string;
    location: string;
    country: string;
  }>;
  /** For the owner: a known city or region, no country named. */
  places: Array<{
    slug: string;
    login: string;
    location: string;
    suggests: string;
  }>;
  /** Several places named. */
  several: Array<{
    slug: string;
    login: string;
    location: string;
    named: string[];
  }>;
  /** A location that names no place the rule knows. */
  unclear: Array<{ slug: string; login: string; location: string }>;
  /** Robots whose owner states no location. */
  noLocation: number;
  /** Robots of organisations: not this rule's (npm run robots:origin). */
  organisations: number;
  /** Robots whose owner's account is gone. */
  missing: string[];
  /** Robots per country among `set`, the largest first. */
  perCountry: Array<{ country: string; robots: number }>;
}

/**
 * What the rule would do for robots that have no origin yet, given their
 * owners' profiles. Decides nothing for organisations.
 */
export function planPersonOrigins(
  robots: PersonRobot[],
  profiles: Map<string, OwnerProfile>,
): PersonOriginPlan {
  const plan: PersonOriginPlan = {
    set: [],
    places: [],
    several: [],
    unclear: [],
    noLocation: 0,
    organisations: 0,
    missing: [],
    perCountry: [],
  };
  const counts = new Map<string, number>();
  for (const robot of robots) {
    const login = robot.sourceOwner;
    const profile = profiles.get(login.toLowerCase());
    if (!profile || profile.type === "Missing") {
      plan.missing.push(`${robot.slug} (@${login})`);
      continue;
    }
    if (profile.type !== "User") {
      plan.organisations++;
      continue;
    }
    const origin = originFromPersonLocation(profile.location);
    const row = { slug: robot.slug, login, location: profile.location ?? "" };
    if (origin.country !== null) {
      plan.set.push({ ...row, country: origin.country });
      counts.set(origin.country, (counts.get(origin.country) ?? 0) + 1);
    } else if (origin.why === "empty") plan.noLocation++;
    else if (origin.why === "place")
      plan.places.push({ ...row, suggests: origin.suggests });
    else if (origin.why === "several")
      plan.several.push({ ...row, named: origin.named });
    else plan.unclear.push(row);
  }
  plan.perCountry = [...counts]
    .map(([country, n]) => ({ country, robots: n }))
    .sort((a, b) => b.robots - a.robots || a.country.localeCompare(b.country));
  return plan;
}
