import { describe, expect, it } from "vitest";
import {
  hubModelRepo,
  hubModelUrl,
  parametersInWords,
  rateLimitLeft,
  readHubAnswer,
  readStoredHub,
} from "@/lib/software/hub";

// An AI model's figures on Hugging Face (layouts step 3). The answer below
// is the API's real answer for lerobot/smolvla_base on 2026-11-06 (one
// request as RobothecaBot), with its RateLimit header.

const SMOLVLA = {
  _id: "683c069f3f2842f6afffe5ff",
  id: "lerobot/smolvla_base",
  downloads: 161900,
  likes: 492,
  gated: false,
  safetensors: {
    parameters: { F32: 3273552, BF16: 446772624 },
    total: 450046176,
  },
};

describe("Hugging Face figures", () => {
  it("reads the model from its page or one of its files, nothing else", () => {
    expect(hubModelRepo("https://huggingface.co/lerobot/smolvla_base")).toBe(
      "lerobot/smolvla_base",
    );
    // X-Planner's weightsSource is its licence file (seed/software.json).
    expect(
      hubModelRepo(
        "https://huggingface.co/x-square-robot/X-Planner-9B-0916/blob/main/LICENSE",
      ),
    ).toBe("x-square-robot/X-Planner-9B-0916");
    expect(
      hubModelRepo(
        "https://huggingface.co/datasets/lerobot/svla_so101_pickplace",
      ),
    ).toBeNull();
    expect(
      hubModelRepo("https://huggingface.co/spaces/lerobot/visualize_dataset"),
    ).toBeNull();
    expect(hubModelRepo("https://huggingface.co/lerobot")).toBeNull();
    expect(hubModelRepo("https://github.com/huggingface/lerobot")).toBeNull();
    expect(
      hubModelRepo("http://huggingface.co/lerobot/smolvla_base"),
    ).toBeNull();
    expect(hubModelRepo(null)).toBeNull();
  });

  it("asks only for the fields Robotheca shows", () => {
    expect(hubModelUrl("lerobot/smolvla_base")).toBe(
      "https://huggingface.co/api/models/lerobot/smolvla_base?expand=downloads&expand=likes&expand=safetensors&expand=gated",
    );
  });

  it("reads downloads, likes, the parameter count and gating from the answer", () => {
    expect(readHubAnswer("lerobot/smolvla_base", SMOLVLA)).toEqual({
      repo: "lerobot/smolvla_base",
      downloads: 161900,
      likes: 492,
      parameters: 450046176,
      gated: false,
    });
    // No safetensors files: no parameter count, never a guess.
    expect(
      readHubAnswer("o/m", { downloads: 3, likes: 0, gated: "manual" }),
    ).toEqual({
      repo: "o/m",
      downloads: 3,
      likes: 0,
      parameters: null,
      gated: true,
    });
    // Counts missing or not whole numbers: no figures at all.
    expect(readHubAnswer("o/m", { likes: 4 })).toBeNull();
    expect(readHubAnswer("o/m", { downloads: -1, likes: 4 })).toBeNull();
    expect(readHubAnswer("o/m", { downloads: 1.5, likes: 4 })).toBeNull();
    expect(readHubAnswer("o/m", "<html>")).toBeNull();
  });

  it("reads stored figures back, and none for a model found missing", () => {
    const stored = readHubAnswer("lerobot/smolvla_base", SMOLVLA);
    expect(readStoredHub(JSON.parse(JSON.stringify(stored)))).toEqual(stored);
    expect(readStoredHub({ repo: "o/m", missing: "HTTP 404" })).toBeNull();
    expect(readStoredHub(null)).toBeNull();
  });

  it("reads what is left in the rate-limit window", () => {
    expect(rateLimitLeft('"api";r=499;t=159')).toEqual({
      remaining: 499,
      resetSeconds: 159,
    });
    expect(rateLimitLeft(null)).toBeNull();
    expect(rateLimitLeft('"api"')).toBeNull();
  });

  it("says a parameter count in words", () => {
    expect(parametersInWords(450046176)).toBe("450 million");
    expect(parametersInWords(4_600_000_000)).toBe("4.6 billion");
    expect(parametersInWords(16_500_000_000)).toBe("16.5 billion");
    expect(parametersInWords(85_000)).toBe("85,000");
  });
});
