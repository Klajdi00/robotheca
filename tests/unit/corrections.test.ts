import { afterEach, describe, expect, it, vi } from "vitest";
import {
  areaLabel,
  CORRECTIONS_OPEN,
  correctionsShown,
  TEXT_MAX,
  validateCorrection,
} from "@/lib/corrections/correction";

// "Report outdated info" (item 22.16b): the form's checks, and the switch
// that keeps it hidden until the owner's yes to the /privacy words.

const valid = {
  area: "cost",
  text: "The servo is now $14.90 at the shop linked.",
  email: "",
};

afterEach(() => vi.unstubAllEnvs());

describe("a report of outdated info", () => {
  it("needs what it is about and a few words; the email is optional", () => {
    expect(validateCorrection(valid)).toEqual({});
    expect(validateCorrection({ ...valid, email: "ana@example.com" })).toEqual(
      {},
    );
    expect(validateCorrection({ area: "", text: "short", email: "" })).toEqual({
      area: "Choose what it is about.",
      text: "Say what is out of date, in 10 characters or more.",
    });
    expect(validateCorrection({ ...valid, area: "price" }).area).toBeDefined();
  });

  it("refuses a long text and a wrong email address", () => {
    expect(
      validateCorrection({ ...valid, text: "x".repeat(TEXT_MAX + 1) }).text,
    ).toBe(`${TEXT_MAX} characters at most.`);
    expect(validateCorrection({ ...valid, email: "ana@" }).email).toBe(
      "This email address does not look right.",
    );
  });

  it("names each area for the admins", () => {
    expect(areaLabel("files")).toBe("Files or 3D view");
    expect(areaLabel("unknown")).toBe("unknown");
  });

  it("stays hidden until the owner's yes, unless previewed", () => {
    expect(CORRECTIONS_OPEN).toBe(false);
    vi.stubEnv("CORRECTIONS_PREVIEW", "");
    expect(correctionsShown()).toBe(false);
    vi.stubEnv("CORRECTIONS_PREVIEW", "1");
    expect(correctionsShown()).toBe(true);
  });
});
