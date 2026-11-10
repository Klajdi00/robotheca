import { describe, expect, it } from "vitest";
import {
  lineMatches,
  partHit,
  partHitText,
  partWords,
  prefilterWord,
} from "@/lib/parts/line-search";

// Search inside parts lists (src/lib/parts/line-search.ts).

const match = (line: string, search: string) =>
  lineMatches(line, partWords(search));

describe("lineMatches", () => {
  it("finds a model with or without dashes and spaces, inside a longer one", () => {
    expect(match("Feetech STS3215 servo, 12 V", "STS3215")).toBe(true);
    expect(match("Feetech STS-3215 servo", "sts3215")).toBe(true);
    expect(match("Dynamixel XL330-M077-T", "XL 330")).toBe(true);
    expect(match("ESP32-S3 DevKitC", "esp32")).toBe(true);
    expect(match("ESP8266 board", "esp32")).toBe(false);
  });

  it("finds words at the start of a word, in any order, all in one line", () => {
    expect(match("Dynamixel XL330 servo", "servo dynamixel")).toBe(true);
    expect(match("Micro servos (SG90)", "servo")).toBe(true);
    expect(match("Harmonic drive", "arm")).toBe(false);
    expect(match("Robot arm link, printed", "arm")).toBe(true);
    expect(match("Dynamixel XL330", "dynamixel servo")).toBe(false);
  });

  it("ignores case and accents", () => {
    expect(match("Moteur électrique 12V", "ELECTRIQUE")).toBe(true);
  });
});

describe("partWords", () => {
  it("runs nothing for a search too short", () => {
    expect(partWords("")).toEqual([]);
    expect(partWords(" a ")).toEqual([]);
    expect(partWords("--")).toEqual([]);
    expect(partWords("pi")).toEqual(["pi"]);
  });
});

describe("prefilterWord", () => {
  it("picks the longest word, compacted when it is a model", () => {
    expect(prefilterWord(partWords("servo XL-330"))).toEqual({
      text: "xl330",
      compact: true,
    });
    expect(prefilterWord(partWords("dynamixel servo"))).toEqual({
      text: "dynamixel",
      compact: false,
    });
    expect(prefilterWord([])).toBeNull();
  });
});

describe("partHit", () => {
  const lines = [
    { name: "Raspberry Pi 5", quantity: 1 },
    { name: "STS3215 servo, 12 V", quantity: 9 },
    { name: "STS3215 spare horn", quantity: null },
  ];

  it("gives the first matching line and how many more", () => {
    const hit = partHit(lines, partWords("sts3215"));
    expect(hit).toEqual({
      line: "STS3215 servo, 12 V",
      quantity: 9,
      more: 1,
    });
    expect(partHitText(hit!)).toBe("STS3215 servo, 12 V ×9, and 1 more line");
    expect(partHit(lines, partWords("jetson"))).toBeNull();
  });

  it("writes one line without a quantity of 1", () => {
    expect(partHitText({ line: "Raspberry Pi 5", quantity: 1, more: 0 })).toBe(
      "Raspberry Pi 5",
    );
    expect(
      partHitText({ line: "PLA filament, kg", quantity: 1.5, more: 2 }),
    ).toBe("PLA filament, kg ×1.5, and 2 more lines");
  });
});
