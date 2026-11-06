import { describe, expect, it } from "vitest";
import { readmeAllowed, readStoredReadme } from "@/lib/software/readme";

// The creator's README on the page (layouts step 5; the owner's decision
// of 2026-11-04): only under a licence that allows copying and commercial
// use; never unlicensed, non-commercial, no-derivatives or custom.

describe("the creator's README", () => {
  it("is copied only under a licence that allows it", () => {
    for (const ok of [
      "MIT",
      "Apache-2.0",
      "BSD-3-Clause",
      "GPL-3.0-only",
      "LGPL-3.0-or-later",
      "MPL-2.0",
      "CC-BY-4.0",
      "CC-BY-SA-4.0",
      "Apache-2.0 OR MIT",
    ]) {
      expect(readmeAllowed(ok), ok).toBe(true);
    }
    for (const no of [
      "CC-BY-NC-4.0",
      "CC-BY-ND-4.0",
      "PolyForm-Noncommercial-1.0.0",
      "NONE",
      "LicenseRef-Custom-Terms",
      "",
      null,
    ]) {
      expect(readmeAllowed(no), String(no)).toBe(false);
    }
  });

  it("reads a stored README, and nothing malformed", () => {
    const good = {
      path: "README.md",
      commit: "a".repeat(40),
      text: "# Tool",
      readAt: "2026-11-06T12:00:00.000Z",
    };
    expect(readStoredReadme(good)).toEqual(good);
    expect(readStoredReadme({ ...good, commit: "main" })).toBeNull();
    expect(readStoredReadme({ ...good, text: "  " })).toBeNull();
    expect(readStoredReadme(null)).toBeNull();
  });
});
