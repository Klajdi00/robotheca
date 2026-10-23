import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ASSISTANT_FALLBACK_MODEL,
  ASSISTANT_MODEL,
  assistantModels,
  scalewayModel,
  withFallback,
} from "@/lib/assistant/model";
import { LlmError } from "@/lib/llm";

// The assistant's models: qwen3.6 first, Mistral Small 3.2 when it fails
// (the owner, 2026-10-23).

afterEach(() => vi.unstubAllEnvs());

describe("assistantModels", () => {
  it("is qwen3.6 with Mistral Small 3.2 behind it by default", () => {
    vi.stubEnv("ASSISTANT_MODEL", "");
    vi.stubEnv("ASSISTANT_FALLBACK_MODEL", "");
    expect(assistantModels()).toEqual({
      primary: "qwen3.6-35b-a3b",
      fallback: "mistral-small-3.2-24b-instruct-2506",
    });
    expect([ASSISTANT_MODEL, ASSISTANT_FALLBACK_MODEL]).toEqual([
      "qwen3.6-35b-a3b",
      "mistral-small-3.2-24b-instruct-2506",
    ]);
  });

  it("follows .env, and 'none' or the same model means no fallback", () => {
    vi.stubEnv("ASSISTANT_MODEL", "gemma-4-26b-a4b-it");
    vi.stubEnv("ASSISTANT_FALLBACK_MODEL", "none");
    expect(assistantModels().fallback).toBeNull();
    vi.stubEnv("ASSISTANT_FALLBACK_MODEL", "gemma-4-26b-a4b-it");
    expect(assistantModels()).toEqual({
      primary: "gemma-4-26b-a4b-it",
      fallback: null,
    });
  });
});

describe("scalewayModel", () => {
  it("refuses a missing or misshapen key before any call", () => {
    vi.stubEnv("SCALEWAY_SECRET_KEY", "");
    expect(() => scalewayModel(ASSISTANT_MODEL)).toThrow("it is not set");
    vi.stubEnv("SCALEWAY_SECRET_KEY", "0f8e2a1c-3b4d-4e5f-8a9b-0c1d2e3f4a5bx");
    expect(() => scalewayModel(ASSISTANT_MODEL)).toThrow("36 characters");
  });
});

describe("withFallback", () => {
  it("keeps the first model's answer when it works", async () => {
    const second = vi.fn();
    const result = await withFallback([
      { model: "a", run: async () => "first" },
      { model: "b", run: second },
    ]);
    expect(result).toEqual({ value: "first", model: "a", failed: [] });
    expect(second).not.toHaveBeenCalled();
  });

  it("moves on after an error or an unusable answer, and says why", async () => {
    const result = await withFallback([
      {
        model: "a",
        run: async () => {
          throw new LlmError("timeout", "scaleway did not answer in time");
        },
      },
      { model: "b", run: async () => null },
      { model: "c", run: async () => "third" },
    ]);
    expect(result.model).toBe("c");
    expect(result.failed).toEqual([
      { model: "a", reason: "timeout: scaleway did not answer in time" },
      { model: "b", reason: "unusable answer" },
    ]);
  });

  it("fails when no model answers", async () => {
    await expect(
      withFallback([
        { model: "a", run: async () => null },
        {
          model: "b",
          run: async () => {
            throw new LlmError("failed", "scaleway answered 404");
          },
        },
      ]),
    ).rejects.toThrow("No model answered (a: unusable answer; b: failed");
  });

  it("never falls back after the person stops, or on a bug", async () => {
    const stop = new AbortController();
    stop.abort();
    const second = vi.fn();
    await expect(
      withFallback(
        [
          {
            model: "a",
            run: async () => {
              throw new LlmError("timeout", "stopped");
            },
          },
          { model: "b", run: second },
        ],
        stop.signal,
      ),
    ).rejects.toThrow("stopped");
    await expect(
      withFallback([
        {
          model: "a",
          run: async () => {
            throw new TypeError("a bug");
          },
        },
        { model: "b", run: second },
      ]),
    ).rejects.toThrow("a bug");
    expect(second).not.toHaveBeenCalled();
  });
});
