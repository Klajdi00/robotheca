import { describe, expect, it } from "vitest";
import { needsReadme } from "@/lib/score/store";

// When the worker reads a robot's README again for the score.

describe("needsReadme", () => {
  const facts = { path: "README.md", chars: 900, pictures: 2 };

  it("reads a README never measured, or measured at another commit", () => {
    expect(needsReadme({ sourceRef: "a1", readmeFacts: null })).toBe(true);
    expect(
      needsReadme({
        sourceRef: "a1",
        readmeFacts: {
          commitSha: "b2",
          readme: { ...facts, namesMujoco: false },
        },
      }),
    ).toBe(true);
  });

  it("reads again what was measured before MuJoCo was looked for (2026-10-23)", () => {
    expect(
      needsReadme({
        sourceRef: "a1",
        readmeFacts: { commitSha: "a1", readme: facts },
      }),
    ).toBe(true);
    expect(
      needsReadme({
        sourceRef: "a1",
        readmeFacts: {
          commitSha: "a1",
          readme: { ...facts, namesMujoco: false },
        },
      }),
    ).toBe(false);
  });

  it("leaves a repository without a README alone", () => {
    expect(
      needsReadme({
        sourceRef: "a1",
        readmeFacts: { commitSha: "a1", readme: null },
      }),
    ).toBe(false);
  });
});
