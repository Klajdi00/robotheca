import { describe, expect, it } from "vitest";
import { MAX_STEP_TITLE, stepTitle } from "@/lib/robots/step-title";

// Build-step titles are never cut mid-sentence (2026-10-23: 67 titles on
// 40 robots had been cut at 80 characters).

describe("stepTitle", () => {
  it("keeps a title that fits, with its spaces tidied", () => {
    expect(stepTitle("  Print the parts   from stl/ ")).toBe(
      "Print the parts from stl/",
    );
  });

  it("shortens a long title at a natural break", () => {
    expect(
      stepTitle(
        "Wire the ESP32, A4988 drivers and MPU-6050 IMU as described in hardware/wiring.md and the schematic",
      ),
    ).toBe("Wire the ESP32, A4988 drivers and MPU-6050 IMU");
    expect(
      stepTitle(
        "Tune and run the dual PID, then optionally train and deploy the PPO policy from simulation/agents",
      ),
    ).toBe("Tune and run the dual PID");
  });

  it("otherwise cuts at a whole word, never a dangling one, and says so", () => {
    const long =
      "Mount the top cover routing servo and battery leads throughout the chassis neatly toward the switch";
    const title = stepTitle(long);
    expect(title.endsWith("…")).toBe(true);
    expect(title.length).toBeLessThanOrEqual(MAX_STEP_TITLE);
    expect(long.startsWith(title.slice(0, -1))).toBe(true);
    expect(title).not.toMatch(/\s(the|toward)…$/);
  });

  it("never returns more than the limit", () => {
    const words = Array.from({ length: 40 }, (_, i) => `word${i}`).join(" ");
    expect(stepTitle(words).length).toBeLessThanOrEqual(MAX_STEP_TITLE);
  });
});
