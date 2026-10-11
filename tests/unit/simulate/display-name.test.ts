import { describe, expect, it } from "vitest";
import { displayName } from "@/lib/simulate/control";

// Slider names people can read (2026-10-11: "left_shoulder_joint" was hard
// to use).
describe("joint names on the sliders", () => {
  it.each([
    ["left_shoulder_joint", "Left shoulder"],
    ["shoulder_pan", "Shoulder pan"],
    ["shoulderPan", "Shoulder pan"],
    ["joint3", "Joint 3"],
    ["Joint_1", "Joint 1"],
    ["right-knee", "Right knee"],
    ["wrist_roll_link", "Wrist roll"],
    ["gripper", "Gripper"],
    ["J1", "J 1"],
  ])("%s → %s", (name, shown) => {
    expect(displayName(name)).toBe(shown);
  });
});
