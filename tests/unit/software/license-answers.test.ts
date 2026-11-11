import { describe, expect, it } from "vitest";
import { licenseAnswer } from "@/lib/software/license-answers";

// The makers' own answer about a licence, cited with its link (the owner,
// 2026-11-11: NVIDIA's answer on Isaac-GR00T issue #803 for the N1.7
// weights).

describe("licenseAnswer", () => {
  it("cites NVIDIA's answer for the GR00T N1.7 weights", () => {
    expect(
      licenseAnswer("https://huggingface.co/nvidia/GR00T-N1.7-3B/"),
    ).toEqual({
      weightsSource: "https://huggingface.co/nvidia/GR00T-N1.7-3B",
      by: "NVIDIA",
      url: "https://github.com/NVIDIA/Isaac-GR00T/issues/803#issuecomment-6759645140",
      on: "10 November 2026",
    });
  });

  // N1.6 and N1.5 share the code repository but not the answer.
  it("is null for the other GR00T weights and for none", () => {
    expect(
      licenseAnswer("https://huggingface.co/nvidia/GR00T-N1.6-3B"),
    ).toBeNull();
    expect(licenseAnswer(null)).toBeNull();
  });
});
