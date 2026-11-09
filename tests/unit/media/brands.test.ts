import { describe, expect, it } from "vitest";
import { BRANDS, brandCounts } from "@/lib/media/brands";

// The media kit's "companies whose parts our robots use most" (B14):
// matched in parts' names and shops, counted once per robot.

const part = (
  robotId: string,
  name: string,
  supplier: string | null = null,
) => ({
  robotId,
  name,
  supplier,
});

describe("brands in the parts lists", () => {
  it("counts each brand once per robot, most first", () => {
    expect(
      brandCounts([
        part("so-101", "Feetech STS3215 servo, 7.4V"),
        part("so-101", "STS3215 servo, 12V"),
        part("so-101", "Waveshare bus servo adapter"),
        part("lekiwi", "STS 3215 servo"),
        part("lekiwi", "Raspberry Pi 5"),
        part("koch", "Dynamixel XL330-M288-T"),
        part("koch", "Dynamixel XL430-W250-T"),
      ]),
    ).toEqual([
      { name: "Feetech (servos)", robots: 2 },
      { name: "Raspberry Pi", robots: 1 },
      { name: "ROBOTIS (Dynamixel)", robots: 1 },
      { name: "Waveshare", robots: 1 },
    ]);
  });

  it("reads the shop too", () => {
    expect(brandCounts([part("a", "M3 standoffs", "Adafruit")])).toEqual([
      { name: "Adafruit", robots: 1 },
    ]);
  });

  it.each([
    ["ESP32-S3 DevKitC", "Espressif (ESP32)"],
    ["NVIDIA Jetson Orin Nano", "NVIDIA (Jetson)"],
    ["Seeed XIAO ESP32C3", "Seeed Studio"],
    ["Intel RealSense D435", "Intel RealSense"],
    ["Teensy 4.1", "PJRC (Teensy)"],
    ["Raspberry Pi Pico", "Raspberry Pi"],
  ])("%s counts for %s", (name, brand) => {
    expect(brandCounts([part("a", name)]).map((b) => b.name)).toContain(brand);
  });

  it("does not match a word inside another", () => {
    // "arduinoesque" or "picoliter" are not brands.
    expect(brandCounts([part("a", "picoliter pipette")])).toEqual([]);
    expect(brandCounts([part("a", "M3 screws")])).toEqual([]);
  });

  it("names each brand once", () => {
    const names = BRANDS.map((b) => b.name);
    expect(new Set(names).size).toBe(names.length);
  });
});
