import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// The assistant's mascot, design B (mockups/mascot-b/): four states in CSS,
// and nothing moves for visitors who turned off motion (the owner's brief,
// 2026-11-04).

const css = readFileSync(
  path.join(process.cwd(), "src/components/assistant/mascot.module.css"),
  "utf8",
);

describe("the mascot", () => {
  it("has the four states of design B", () => {
    for (const state of ["idle", "open", "thinking", "happy"]) {
      expect(css).toContain(`[data-state="${state}"]`);
    }
  });

  it("moves nothing when the visitor asks for reduced motion", () => {
    const reduced = css.slice(css.indexOf("prefers-reduced-motion: reduce"));
    expect(reduced).toMatch(/animation:\s*none\s*!important/);
    expect(reduced).toMatch(/transition:\s*none\s*!important/);
  });
});
