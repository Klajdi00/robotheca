import { describe, expect, it } from "vitest";
import {
  originFromPersonLocation,
  PERSON_ORIGIN_CODES,
  PERSON_ORIGINS_LIVE,
  planPersonOrigins,
} from "@/lib/robots/origin-person";

// A person's stated location (the owner, 2026-11-10): it counts as a
// robot's origin only when it clearly names one country; a bare city, a
// region, two places or anything else is left for the owner's list.
// The strings are forms people write on a GitHub profile.

const country = (location: string | null) =>
  originFromPersonLocation(location).country;
const why = (location: string | null) => {
  const origin = originFromPersonLocation(location);
  return origin.country !== null ? "counted" : origin.why;
};

describe("a person's stated location", () => {
  it("counts when it clearly names one country", () => {
    for (const [location, code] of [
      ["Nara, Japan", "JP"],
      ["Seoul, Korea", "KR"],
      ["Japan", "JP"],
      ["Somewhere in Japan", "JP"],
      ["Kyoto, Japan 🇯🇵", "JP"],
      ["日本", "JP"],
      ["東京都, 日本", "JP"],
      ["South Korea", "KR"],
      ["Republic of Korea", "KR"],
      ["서울, 대한민국", "KR"],
      ["Shenzhen, China", "CN"],
      ["中国 上海", "CN"],
      ["Taipei, Taiwan", "TW"],
      ["Hong Kong", "HK"],
      ["Bengaluru, India", "IN"],
      ["Berlin, Germany", "DE"],
      ["Deutschland", "DE"],
      ["Lyon, France", "FR"],
      ["The Netherlands", "NL"],
      ["Zürich, Switzerland", "CH"],
      ["Guadalajara, México", "MX"],
      ["São Paulo, Brasil", "BR"],
      ["Istanbul, Türkiye", "TR"],
      ["Ankara, Turkey", "TR"],
      ["Prague, Czech Republic", "CZ"],
      ["Lagos, Nigeria", "NG"],
      ["Nairobi, Kenya", "KE"],
      ["Hanoi, Viet Nam", "VN"],
      ["Dubai, UAE", "AE"],
      ["Auckland, New Zealand", "NZ"],
      ["Sarajevo, Bosnia and Herzegovina", "BA"],
      ["Pristina, Kosovo", "XK"],
    ] as const) {
      expect([location, country(location)]).toEqual([location, code]);
    }
  });

  it("reads the United States and the United Kingdom in their short forms", () => {
    expect(country("Austin, Texas, USA")).toBe("US");
    expect(country("Boston, MA, U.S.A.")).toBe("US");
    expect(country("Portland, OR, US")).toBe("US");
    expect(country("United States of America")).toBe("US");
    expect(country("Atlanta, Georgia, USA")).toBe("US");
    expect(country("London, UK")).toBe("GB");
    expect(country("Edinburgh, Scotland")).toBe("GB");
    expect(country("Belfast, Northern Ireland")).toBe("GB");
    // The word "us" is not a country.
    expect(country("Come join us")).toBeNull();
  });

  it("reads Hong Kong as Hong Kong, with or without SAR or China (the owner, 2026-11-11)", () => {
    for (const location of [
      "Hong Kong",
      "Hong Kong, China",
      "Hong Kong SAR",
      "Hong Kong SAR, China",
      "Hong Kong S.A.R.",
      "Hong Kong SAR China",
      "HKSAR",
      "China, Hong Kong",
      "Kowloon, Hong Kong",
      "香港",
      "中国香港",
      "香港, 中国",
    ]) {
      expect([location, country(location)]).toEqual([location, "HK"]);
    }
    // China alone is China.
    expect(country("Shenzhen, China")).toBe("CN");
  });

  it("does not count two places", () => {
    for (const location of [
      "Japan / USA",
      "Shanghai and San Francisco",
      "From Brazil, living in Japan",
      "Taiwan, China",
      // Hong Kong with a mainland city is two places.
      "Shenzhen and Hong Kong",
      "Paris, Texas, USA",
      "London, Ontario, Canada",
      "Lebanon, Ohio",
      "Peru, Indiana",
    ]) {
      expect([location, why(location)]).toEqual([location, "several"]);
    }
    expect(originFromPersonLocation("Japan / USA")).toEqual({
      country: null,
      why: "several",
      named: ["JP", "US"],
    });
  });

  it("does not count a bare city or a region, and says which country it suggests", () => {
    expect(originFromPersonLocation("Tokyo")).toEqual({
      country: null,
      why: "place",
      suggests: "JP",
    });
    for (const [location, suggests] of [
      ["Tokyo, JP", "JP"],
      ["Seoul", "KR"],
      ["Shenzhen", "CN"],
      ["Berlin", "DE"],
      ["San Francisco, CA", "US"],
      ["California", "US"],
      ["Austin, TX", "US"],
      ["New York City", "US"],
      ["New Mexico", "US"],
      ["Toronto, Ontario", "CA"],
    ] as const) {
      expect([location, originFromPersonLocation(location)]).toEqual([
        location,
        { country: null, why: "place", suggests },
      ]);
    }
  });

  it("does not count what names no place, or an ambiguous name", () => {
    for (const location of [
      "Earth",
      "Remote",
      "The Internet",
      "Worldwide",
      "Europe",
      "South America",
      "🇯🇵",
      "CA",
      "Holland",
      // The country or the US state.
      "Georgia",
      "Tbilisi, Georgia",
      "Athens, Georgia",
      "University of Georgia",
      // Two countries share the name.
      "Congo",
      "Jersey City, NJ",
    ]) {
      expect([location, why(location)]).toEqual([location, "unclear"]);
    }
  });

  it("says when nothing is stated", () => {
    expect(why(null)).toBe("empty");
    expect(why("   ")).toBe("empty");
  });

  it("never reads a short name inside a longer one", () => {
    expect(country("Port Moresby, Papua New Guinea")).toBe("PG");
    expect(country("Conakry, Guinea")).toBe("GN");
    expect(country("Santo Domingo, Dominican Republic")).toBe("DO");
    expect(country("Juba, South Sudan")).toBe("SS");
    expect(country("Niamey, Niger")).toBe("NE");
    expect(country("Dublin, Ireland")).toBe("IE");
    expect(country("Kinshasa, Democratic Republic of the Congo")).toBe("CD");
    expect(country("Indiana")).toBeNull();
  });

  it("knows every ISO country by an English name", () => {
    expect(PERSON_ORIGIN_CODES).toHaveLength(250);
    expect(new Set(PERSON_ORIGIN_CODES).size).toBe(250);
    const names = new Intl.DisplayNames(["en"], {
      type: "region",
      fallback: "none",
    });
    for (const code of PERSON_ORIGIN_CODES) {
      const name = names.of(code);
      expect([code, typeof name]).toEqual([code, "string"]);
      // Georgia and Jersey are never counted; the two Congos only by
      // their full names.
      if (["GE", "JE", "CD", "CG"].includes(code)) continue;
      expect([code, country(name!)]).toEqual([code, code]);
    }
  });
});

describe("the plan for robots without an origin", () => {
  const profiles = new Map([
    ["ada", { type: "User", location: "Nara, Japan" }],
    ["ben", { type: "User", location: "Tokyo" }],
    ["cy", { type: "User", location: "Japan / USA" }],
    ["dee", { type: "User", location: "Earth" }],
    ["eve", { type: "User", location: null }],
    ["lab", { type: "Organization", location: "Seoul, Korea" }],
    ["gone", { type: "Missing", location: null }],
    ["kim", { type: "User", location: "Seoul, Korea" }],
  ]);
  const robots = [
    { slug: "arm-a", sourceOwner: "Ada" },
    { slug: "arm-a2", sourceOwner: "ada" },
    { slug: "rover-b", sourceOwner: "ben" },
    { slug: "hand-c", sourceOwner: "cy" },
    { slug: "dog-d", sourceOwner: "dee" },
    { slug: "drone-e", sourceOwner: "eve" },
    { slug: "arm-lab", sourceOwner: "lab" },
    { slug: "arm-gone", sourceOwner: "gone" },
    { slug: "arm-k", sourceOwner: "kim" },
    { slug: "arm-unknown", sourceOwner: "nobody" },
  ];

  it("sets only what names one country, and lists the rest for a person", () => {
    const plan = planPersonOrigins(robots, profiles);
    expect(plan.set.map((r) => [r.slug, r.country])).toEqual([
      ["arm-a", "JP"],
      ["arm-a2", "JP"],
      ["arm-k", "KR"],
    ]);
    expect(plan.perCountry).toEqual([
      { country: "JP", robots: 2 },
      { country: "KR", robots: 1 },
    ]);
    expect(plan.places).toEqual([
      { slug: "rover-b", login: "ben", location: "Tokyo", suggests: "JP" },
    ]);
    expect(plan.several.map((r) => r.slug)).toEqual(["hand-c"]);
    expect(plan.unclear.map((r) => r.slug)).toEqual(["dog-d"]);
    expect(plan.noLocation).toBe(1);
    // An organisation is the other rule's (npm run robots:origin).
    expect(plan.organisations).toBe(1);
    expect(plan.missing).toEqual(["arm-gone (@gone)", "arm-unknown (@nobody)"]);
  });
});

describe("the switch", () => {
  // One switch for the collection pages' sentence, /privacy's paragraph
  // and the script's --write: on only in the deploy that writes the first
  // origins from people's profiles (the owner, 2026-11-11), with
  // /privacy's date set to that day.
  it("is off until the owner chooses that deploy", () => {
    expect(PERSON_ORIGINS_LIVE).toBe(false);
  });
});
