import { describe, expect, it } from "vitest";
import { errorReference } from "@/lib/error-reference";

// The error pages show Next.js's digest as a reference, never anything
// else from the error (src/lib/error-reference.ts).

describe("errorReference", () => {
  it("gives a server error's digest", () => {
    const error = Object.assign(new Error("hidden"), { digest: "2783429613" });
    expect(errorReference(error)).toBe("2783429613");
    expect(errorReference({ digest: "NEXT_abc-12_x" })).toBe("NEXT_abc-12_x");
  });

  it("gives nothing without a plain short digest", () => {
    expect(errorReference(new Error("no digest"))).toBeNull();
    expect(errorReference("a thrown string")).toBeNull();
    expect(errorReference(null)).toBeNull();
    expect(errorReference({ digest: 42 })).toBeNull();
    expect(errorReference({ digest: "<b>message</b>" })).toBeNull();
    expect(errorReference({ digest: "x".repeat(41) })).toBeNull();
  });
});
