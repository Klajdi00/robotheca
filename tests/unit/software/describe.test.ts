import { describe, expect, it } from "vitest";
import { checkSummary, fitSummary } from "@/lib/software/describe";

// Phase 10, step 7: the model's description is checked against the README
// (no link, no number the README does not state) and fitted to 200
// characters.

const README = `# MuJoCo
MuJoCo is a physics engine. Version 3.16 runs on Linux, Windows and macOS.
It needs no GPU. Python 3.10 or newer.`;

describe("fitting a summary", () => {
  it("keeps a summary that fits", () => {
    expect(fitSummary("A physics engine for robotics.")).toBe(
      "A physics engine for robotics.",
    );
  });

  it("keeps the first sentence of a long summary when it says enough", () => {
    const long = `MuJoCo is a general-purpose physics engine for fast and accurate simulation of robots. ${"It is used widely in research. ".repeat(5)}`;
    expect(fitSummary(long)).toBe(
      "MuJoCo is a general-purpose physics engine for fast and accurate simulation of robots.",
    );
  });

  it("otherwise cuts at a word, with an ellipsis, within 200 characters", () => {
    const long = `MuJoCo is ${"a very fast engine ".repeat(20)}`;
    const fitted = fitSummary(long);
    expect(fitted.length).toBeLessThanOrEqual(200);
    expect(fitted.endsWith("…")).toBe(true);
    // Cut at a word: the text goes on with a space right after the cut.
    const kept = fitted.slice(0, -1);
    expect(long.startsWith(kept)).toBe(true);
    expect(long[kept.length]).toBe(" ");
  });
});

describe("checking the model's answer", () => {
  it("keeps sentences whose numbers the README states, drops the others", () => {
    expect(
      checkSummary(
        {
          summary: "MuJoCo is a physics engine for robotics research.",
          points: [
            "Version 3.16 runs on Linux, Windows and macOS.",
            "It simulates 1000 robots at once.",
            "see mujoco.org for more",
          ],
          hardware: "Python 3.10 or newer; no GPU needed.",
        },
        README,
      ),
    ).toEqual({
      summary: "MuJoCo is a physics engine for robotics research.",
      points: ["Version 3.16 runs on Linux, Windows and macOS."],
      hardware: "Python 3.10 or newer; no GPU needed.",
      dropped: 2,
    });
  });

  it("refuses a summary with a link or an unstated number", () => {
    expect(
      checkSummary(
        {
          summary: "Fast engine, 50x faster. www.mujoco.org",
          points: [],
          hardware: "",
        },
        README,
      ).summary,
    ).toBeNull();
  });

  it("never states a license: those sentences go, the rest stays", () => {
    // GR00T's points once said "Released under Apache 2.0": a license is
    // read from the license files only.
    expect(
      checkSummary(
        {
          summary:
            "MuJoCo is a physics engine for robotics. It is released under the Apache 2.0 license.",
          points: [
            "Released under Apache 2.0.",
            "Runs on Linux, Windows and macOS.",
            "Model weights follow NVIDIA's open model license.",
            "Free for commercial use under the MIT terms.",
          ],
          hardware: "No GPU needed. Licensed for research only.",
        },
        README,
      ),
    ).toEqual({
      summary: "MuJoCo is a physics engine for robotics.",
      points: ["Runs on Linux, Windows and macOS."],
      hardware: "No GPU needed.",
      dropped: 5,
    });
  });

  it("drops remarks about the README from the summary and the points", () => {
    // FLIR's summary once ended with one (2026-10-16).
    expect(
      checkSummary(
        {
          summary:
            "MuJoCo is a physics engine. The README provided here contains no content beyond file names, so details are limited.",
          points: [
            "Runs on Linux, Windows and macOS.",
            "The README does not state the supported versions.",
          ],
          hardware: "",
        },
        README,
      ),
    ).toEqual({
      summary: "MuJoCo is a physics engine.",
      points: ["Runs on Linux, Windows and macOS."],
      hardware: null,
      dropped: 2,
    });
  });

  it("keeps BSD the system and MIT the university", () => {
    expect(
      checkSummary(
        {
          summary: "Robot software for MIT Biomimetics' Cheetah robots.",
          points: ["Runs on Linux, BSD, macOS and Windows."],
          hardware: "",
        },
        "Cheetah robots from MIT. Linux, BSD, macOS and Windows.",
      ),
    ).toMatchObject({
      summary: "Robot software for MIT Biomimetics' Cheetah robots.",
      points: ["Runs on Linux, BSD, macOS and Windows."],
      dropped: 0,
    });
  });

  it("drops remarks about the README from the hardware line", () => {
    expect(
      checkSummary(
        {
          summary: "MuJoCo is a physics engine.",
          points: [],
          hardware:
            "Runs on Linux, Windows and macOS. The README states no GPU requirement.",
        },
        README,
      ).hardware,
    ).toBe("Runs on Linux, Windows and macOS.");
  });
});
