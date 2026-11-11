// A robot's origin (the owner, 2026-10-11): the region where the project
// was published, from its platform (Gitee, OSHWHub: China) or from the
// location an organisation states on its profile. Never guessed for
// individuals; empty when unknown. Stored as an ISO 3166-1 alpha-2 code.
// A person's stated location has its own, stricter rule (origin-person.ts,
// the owner, 2026-11-10): only when it clearly names one country.

/** Country names and well-known cities, as organisations write them. */
const PLACES: Array<[RegExp, string]> = [
  [
    /\b(china|prc|beijing|shanghai|shenzhen|hangzhou|guangzhou|nanjing|wuhan|chengdu|suzhou|xi'?an|tianjin|harbin|hefei|xiamen|dongguan|changsha|zhengzhou|qingdao|shenyang|lanzhou|ningbo)\b|中国|北京|上海|深圳|杭州|广州|南京|武汉|成都|苏州|西安|天津|哈尔滨|合肥|厦门|东莞|长沙/i,
    "CN",
  ],
  [/\b(hong kong)\b|香港/i, "HK"],
  [/\b(taiwan|taipei|hsinchu|taichung)\b|台湾|臺灣|台北/i, "TW"],
  [/\b(japan|tokyo|osaka|kyoto|nagoya)\b|日本|東京/i, "JP"],
  [/\b(korea|seoul|busan|daejeon)\b|한국|서울/i, "KR"],
  [/\b(singapore)\b/i, "SG"],
  [/\b(india|bangalore|bengaluru|mumbai|delhi|pune|hyderabad)\b/i, "IN"],
  [
    /\b(united states|usa|u\.s\.a?\.|california|san francisco|new york|boston|seattle|cambridge, ma|pittsburgh|austin|mountain view|palo alto)\b/i,
    "US",
  ],
  [/\b(canada|toronto|montreal|vancouver|waterloo)\b/i, "CA"],
  [/\b(united kingdom|uk|england|london|oxford|scotland)\b/i, "GB"],
  [/\b(france|paris|lyon|toulouse)\b/i, "FR"],
  [/\b(germany|deutschland|berlin|munich|münchen|hamburg)\b/i, "DE"],
  [/\b(switzerland|zurich|zürich|lausanne|geneva)\b/i, "CH"],
  [/\b(netherlands|amsterdam|delft|eindhoven)\b/i, "NL"],
  [/\b(spain|españa|madrid|barcelona)\b/i, "ES"],
  [/\b(italy|italia|rome|milan|milano|turin|torino|genoa|genova)\b/i, "IT"],
  [/\b(poland|warsaw|kraków|krakow)\b/i, "PL"],
  [/\b(australia|sydney|melbourne)\b/i, "AU"],
  [/\b(croatia|zagreb)\b/i, "HR"],
  [/\b(austria|vienna|wien)\b/i, "AT"],
  [/\b(belgium|brussels)\b/i, "BE"],
  [/\b(sweden|stockholm)\b/i, "SE"],
  [/\b(denmark|copenhagen)\b/i, "DK"],
  [/\b(norway|oslo)\b/i, "NO"],
  [/\b(finland|helsinki)\b/i, "FI"],
  [/\b(portugal|lisbon)\b/i, "PT"],
  [/\b(czech|czechia|prague)\b/i, "CZ"],
  [/\b(hungary|budapest)\b/i, "HU"],
  [/\b(romania|bucharest)\b/i, "RO"],
  [/\b(greece|athens)\b/i, "GR"],
  [/\b(ireland|dublin)\b/i, "IE"],
  [/\b(ukraine|kyiv|kiev)\b/i, "UA"],
  [/\b(russia|moscow)\b/i, "RU"],
  [/\b(turkey|türkiye|istanbul)\b/i, "TR"],
  [/\b(israel|tel aviv)\b/i, "IL"],
  [/\b(brazil|são paulo|sao paulo)\b/i, "BR"],
  [/\b(mexico|méxico)\b/i, "MX"],
  [/\b(vietnam|hanoi)\b/i, "VN"],
  [/\b(thailand|bangkok)\b/i, "TH"],
  [/\b(indonesia|jakarta)\b/i, "ID"],
  [/\b(malaysia|kuala lumpur)\b/i, "MY"],
  [/\b(new zealand|auckland)\b/i, "NZ"],
];

/** Every country these rules can name (each has its collection page). */
export const KNOWN_ORIGINS: string[] = [
  ...new Set(PLACES.map(([, code]) => code)),
];

/** Every country the places above name in a location, cities included. */
export function originsNamed(location: string): string[] {
  return [
    ...new Set(
      PLACES.filter(([re]) => re.test(location)).map(([, code]) => code),
    ),
  ];
}

/** The country an organisation's stated location names; null if unclear. */
export function originFromLocation(location: string | null): string | null {
  if (!location?.trim()) return null;
  // Hong Kong (the owner, 2026-11-11): a location that names Hong Kong is
  // Hong Kong, with or without "SAR" or "China" beside it. The word for
  // China is left out before reading; a mainland city named with it still
  // makes two places.
  const text = HONG_KONG.test(location)
    ? location.replace(CHINA_WORDS, " ")
    : location;
  const found = originsNamed(text);
  // Two different countries named: unclear, left empty.
  return found.length === 1 ? found[0] : null;
}

const HONG_KONG = /\bhong kong\b|香港/i;
const CHINA_WORDS = /\b(people'?s republic of china|china|prc)\b|中国|中國/gi;

/**
 * Platforms whose projects are published from one region: MakerWorld's
 * Chinese site is one, its worldwide makerworld.com is not.
 */
export function originFromPlatform(url: string): string | null {
  return /^https:\/\/(gitee\.com|oshwhub\.com|atomgit\.com|makerworld\.com\.cn)\//i.test(
    url,
  )
    ? "CN"
    : null;
}

/** "China" for "CN", in English. */
export function originName(code: string): string {
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}
