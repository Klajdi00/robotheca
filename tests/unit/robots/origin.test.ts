import { describe, expect, it } from "vitest";
import {
  originFromLocation,
  originFromPlatform,
  originName,
} from "@/lib/robots/origin";

// A robot's origin (2026-10-11): from its platform or an organisation's
// stated location, never guessed; empty when unclear.

describe("a robot's origin", () => {
  it("reads an organisation's stated location", () => {
    expect(originFromLocation("Hangzhou, Zhejiang, China")).toBe("CN");
    expect(originFromLocation("上海")).toBe("CN");
    expect(originFromLocation("Tokyo")).toBe("JP");
    expect(originFromLocation("Lausanne, Switzerland")).toBe("CH");
  });

  it("reads Hong Kong as Hong Kong, with or without SAR or China (the owner, 2026-11-11)", () => {
    for (const location of [
      "Hong Kong",
      "Hong Kong, China",
      "Hong Kong SAR, China",
      "Hong Kong Science Park, Hong Kong SAR",
      "香港",
      "中国香港",
    ]) {
      expect([location, originFromLocation(location)]).toEqual([
        location,
        "HK",
      ]);
    }
    // A mainland city named with it is two places; China alone is China.
    expect(originFromLocation("Shenzhen and Hong Kong")).toBeNull();
    expect(originFromLocation("Shenzhen, China")).toBe("CN");
  });

  it("stays empty when the location is missing or unclear", () => {
    expect(originFromLocation(null)).toBeNull();
    expect(originFromLocation("Earth")).toBeNull();
    expect(originFromLocation("Shanghai and San Francisco")).toBeNull();
  });

  it("knows the platforms published from China", () => {
    expect(originFromPlatform("https://gitee.com/a/b")).toBe("CN");
    expect(originFromPlatform("https://github.com/a/b")).toBeNull();
  });

  it("names a region in English", () => {
    expect(originName("CN")).toBe("China");
  });
});
