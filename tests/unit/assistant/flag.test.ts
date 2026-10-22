import { afterEach, describe, expect, it, vi } from "vitest";
import { assistantMode, assistantOpen } from "@/lib/assistant/flag";

// The assistant stays off on the live site until the owner says yes
// (2026-10-22): only "1" opens it to everyone, "admins" to admins.

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("the assistant's switch", () => {
  it("is off when unset or set to anything else", () => {
    vi.stubEnv("ASSISTANT_ENABLED", undefined);
    expect(assistantMode()).toBe("off");
    for (const value of ["", "0", "true", "yes", "on", "Admins"]) {
      vi.stubEnv("ASSISTANT_ENABLED", value);
      expect(assistantMode()).toBe("off");
      expect(assistantOpen(true)).toBe(false);
      expect(assistantOpen(false)).toBe(false);
    }
  });

  it("opens to admins only with 'admins'", () => {
    vi.stubEnv("ASSISTANT_ENABLED", "admins");
    expect(assistantMode()).toBe("admins");
    expect(assistantOpen(true)).toBe(true);
    expect(assistantOpen(false)).toBe(false);
  });

  it("opens to everyone with '1'", () => {
    vi.stubEnv("ASSISTANT_ENABLED", " 1 ");
    expect(assistantMode()).toBe("on");
    expect(assistantOpen(false)).toBe(true);
  });
});
