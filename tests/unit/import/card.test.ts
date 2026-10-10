import { describe, expect, it } from "vitest";
import type { Analysis } from "@/lib/import/analyse";
import { applyCard, cardInputOf } from "@/lib/import/card";

// The robot card form: build steps written as "Title | hours | link".

const analysis = {
  urdfs: [],
  found: { partsFolders: [], bomCandidates: [], images: [] },
  bom: null,
  licenses: { hardware: null, software: null, problems: [], files: [] },
} as unknown as Analysis;

const base = cardInputOf({
  name: "Arm",
  summary: "A small arm.",
  category: "arm",
  difficulty: "beginner",
  license: { hardware: "MIT", software: "MIT" },
});

const steps = (text: string) =>
  applyCard({
    draft: {},
    input: { ...base, steps: text },
    kind: "OWNER",
    analysis,
    aiFields: [],
  });

describe("build steps in the card", () => {
  it("reads a title, hours, and a link to a file or a web page", () => {
    const { draft, errors } = steps(
      [
        "Get the parts",
        "Print the parts | 10",
        "Assemble | 2 | docs/assembly.md",
        "Calibrate | https://example.com/docs#calibrate",
        "Wire it | 1.5 | https://example.com/wiring",
      ].join("\n"),
    );
    expect(errors.steps).toBeUndefined();
    expect(draft.build_steps).toEqual([
      { title: "Get the parts" },
      { title: "Print the parts", hours: 10 },
      { title: "Assemble", hours: 2, doc: "docs/assembly.md" },
      { title: "Calibrate", url: "https://example.com/docs#calibrate" },
      { title: "Wire it", hours: 1.5, url: "https://example.com/wiring" },
    ]);
  });

  it("refuses links outside the repository that are not web pages", () => {
    for (const line of [
      "Assemble | 2 | ../secret.md",
      "Assemble | /etc/passwd",
      "Assemble | 2 | javascript:alert(1)",
      "Assemble | 2 | docs/a.md | extra",
      " | 2",
    ]) {
      expect(steps(line).errors.steps, line).toBeDefined();
    }
  });

  it("writes the steps back the same way", () => {
    const draft = {
      build_steps: [
        { title: "Print", hours: 10 },
        { title: "Assemble", doc: "docs/a.md" },
        { title: "Calibrate", url: "https://example.com/c" },
      ],
    };
    expect(cardInputOf(draft).steps).toBe(
      "Print | 10\nAssemble | docs/a.md\nCalibrate | https://example.com/c",
    );
    expect(steps(cardInputOf(draft).steps).draft.build_steps).toEqual(
      draft.build_steps,
    );
  });
});

describe("licenses in a suggestion's card", () => {
  const none = {
    ...analysis,
    licenses: {
      hardware: null,
      software: null,
      problems: [{ code: "no_license_file" }],
      files: [],
    },
  } as unknown as Analysis;
  const save = (allowNoLicense: boolean) =>
    applyCard({
      draft: { license: { hardware: "NONE", software: "NONE" } },
      input: base,
      kind: "SUGGESTION",
      analysis: none,
      aiFields: [],
      allowNoLicense,
    }).draft.license;

  // 2026-10-10: saving the card of one of Robotheca's suggestions erased
  // its "No license", so it could not be sent.
  it("keeps No license for Robotheca's own suggestions", () => {
    expect(save(true)).toEqual({ hardware: "NONE", software: "NONE" });
  });

  it("takes only the license files for anyone else's", () => {
    expect(save(false)).toEqual({ hardware: "", software: "" });
  });
});
