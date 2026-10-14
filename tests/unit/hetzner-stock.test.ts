import { describe, expect, it } from "vitest";
import {
  availableOffers,
  stockReport,
  type ServerType,
  type ServerTypeLocation,
} from "../../scripts/hetzner-stock";

// The daily Hetzner stock check (public beta step 9, 2026-10-14): read from
// GET /v1/server_types, whose per-location `available` replaced the
// datacenters' server_types lists (dropped by Hetzner on 2026-10-01).

const NOW = new Date("2026-10-15T06:00:00Z");
const loc = (
  name: string,
  available: boolean,
  end?: string,
): ServerTypeLocation => ({
  name,
  available,
  deprecation: end ? { unavailable_after: end } : null,
});
const type = (name: string, locations: ServerTypeLocation[]): ServerType => ({
  name,
  cores: 4,
  memory: 8,
  architecture: name.startsWith("cax") ? "arm" : "x86",
  locations,
});

describe("availableOffers", () => {
  it("finds nothing while both types are out of stock", () => {
    const types = [
      type("cx33", [
        loc("fsn1", false),
        loc("nbg1", false),
        loc("hel1", false),
      ]),
      type("cax21", [
        loc("fsn1", false),
        loc("nbg1", false),
        loc("hel1", false),
      ]),
    ];
    expect(availableOffers(types, NOW)).toEqual([]);
  });

  it("finds a type back in stock in a wanted location", () => {
    const types = [
      type("cx33", [loc("fsn1", false), loc("hel1", true)]),
      type("cax21", [loc("nbg1", true)]),
    ];
    expect(availableOffers(types, NOW)).toEqual([
      { serverType: "cx33", location: "hel1", city: "Helsinki" },
      { serverType: "cax21", location: "nbg1", city: "Nuremberg" },
    ]);
  });

  it("ignores locations outside Germany and Finland", () => {
    const types = [
      type("cx33", [loc("ash", true), loc("sin", true)]),
      type("cax21", []),
    ];
    expect(availableOffers(types, NOW)).toEqual([]);
  });

  it("ignores a location where the type can no longer be ordered", () => {
    const types = [
      type("cx33", [
        loc("fsn1", true, "2026-10-01T00:00:00Z"),
        loc("nbg1", true, "2027-01-01T00:00:00Z"),
      ]),
      type("cax21", []),
    ];
    expect(availableOffers(types, NOW)).toEqual([
      { serverType: "cx33", location: "nbg1", city: "Nuremberg" },
    ]);
  });

  it("fails when Hetzner no longer lists a type, instead of saying it is out of stock", () => {
    expect(() => availableOffers([type("cx33", [])], NOW)).toThrow(/cax21/);
  });
});

describe("stockReport", () => {
  const types = [type("cx33", []), type("cax21", [])];

  it("says plainly that nothing can be ordered", () => {
    expect(stockReport(types, [], "2026-10-15")).toBe(
      "On 2026-10-15, no CX33 (4 vCPU, 8 GB, x86) or CAX21 (4 vCPU, 8 GB, arm) can be ordered in Falkenstein (fsn1), Nuremberg (nbg1), Helsinki (hel1).",
    );
  });

  it("lists what can be ordered and how to stop the check", () => {
    const text = stockReport(
      types,
      [{ serverType: "cax21", location: "fsn1", city: "Falkenstein" }],
      "2026-10-15",
    );
    expect(text).toContain("- CAX21 in Falkenstein (fsn1)");
    expect(text).toContain("not a guarantee");
    expect(text).toContain('gh workflow disable "Hetzner stock"');
  });
});
