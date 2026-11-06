import { describe, expect, it } from "vitest";
import { missingFacts, type MissingFields } from "@/lib/software/missing";

// The facts a page leaves out, listed in /admin only (the owner,
// 2026-11-06).

const full: MissingFields = {
  kind: "SOFTWARE",
  platform: "GITHUB",
  summary: "A library for robots.",
  about: { points: ["Does things"], hardware: "A GPU" },
  difficulty: "INTERMEDIATE",
  checkedAt: new Date("2026-11-06"),
  stars: 10,
  hubReadAt: null,
  weightsSource: null,
  weightsLicense: null,
  codeLicense: "Apache-2.0",
  readme: { path: "README.md", commit: "abc", text: "# Hi", readAt: "" },
  useIt: [
    {
      id: "1",
      label: "Install",
      code: "pip install x",
      source: {
        repo: "o/r",
        path: "README.md",
        commit: "a".repeat(40),
        lines: [1, 1],
      },
      checkedBy: "x",
      checkedAt: "2026-11-06",
      status: "approved",
      show: "code",
    },
  ],
};

describe("missingFacts", () => {
  it("lists nothing for a complete software entry", () => {
    expect(missingFacts(full)).toEqual([]);
  });

  it("lists what an empty entry leaves out", () => {
    expect(
      missingFacts({
        ...full,
        summary: null,
        about: null,
        difficulty: null,
        checkedAt: null,
        stars: null,
        readme: null,
        useIt: null,
      }),
    ).toEqual([
      "the one-line summary",
      "the stars",
      "the newest commit and maintenance (not checked yet)",
      "the difficulty",
      "the hardware it needs",
      "what it does (Robotheca's summary)",
      "the README (read at the next check)",
      "an approved install command (the page links to the creator's steps)",
    ]);
  });

  it("never asks for a README its license keeps on GitHub", () => {
    expect(
      missingFacts({ ...full, readme: null, codeLicense: "CC-BY-NC-4.0" }),
    ).not.toContain("the README (read at the next check)");
  });

  it("lists an AI model's Hugging Face facts, not stars", () => {
    const facts = missingFacts({ ...full, kind: "AI_MODEL", stars: null });
    expect(facts).toContain(
      "parameters, downloads and likes (off until Hugging Face answers)",
    );
    expect(facts).toContain("its page on Hugging Face");
    expect(facts).toContain("the weights' license");
    expect(facts).not.toContain("the stars");
  });

  it("counts a pending block as no command", () => {
    expect(
      missingFacts({
        ...full,
        useIt: [{ ...(full.useIt as object[])[0], status: "pending" }],
      }),
    ).toContain(
      "an approved install command (the page links to the creator's steps)",
    );
  });
});
