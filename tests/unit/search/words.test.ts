import { describe, expect, it } from "vitest";
import { matchesWords, queryWords } from "@/lib/search/words";

// The searches the first mission tests tried (2026-10-21), on the text a
// robot is searched by: name, summary, type, level, tools.
const libreRover =
  "LibreRover\nA small, cheap, open-source educational robot built for Arduino and robotics workshops.\nWheeled\nWheeled robots\nBeginner\n3D printer";
const pingti =
  "PingTi Arm\nA low-cost 6-DoF arm based on the SO-100 arm, with a stronger base.\nRobot arm\nRobot arms\nIntermediate";
const astra =
  "ASTRA\nA 9.5 kg legged robot with ROS 2.\nQuadruped\nQuadrupeds\nAdvanced";

const search = (q: string, text: string) => matchesWords(text, queryWords(q));

describe("search words (the missions, 2026-10-21)", () => {
  it("finds a robot dog among quadrupeds", () => {
    expect(search("robot dog", astra)).toBe(true);
    expect(search("robot dog", libreRover)).toBe(false);
  });

  it("finds classroom robots by the words their creators use", () => {
    expect(search("classroom", libreRover)).toBe(true);
    expect(search("school", libreRover)).toBe(true);
    expect(search("students", libreRover)).toBe(true);
    expect(search("classroom", astra)).toBe(false);
  });

  it("finds model names with or without their dash", () => {
    expect(search("SO-100", pingti)).toBe(true);
    expect(search("so100", pingti)).toBe(true);
    expect(search("so 100", pingti)).toBe(true); // "so" and "100" both found
  });

  it("matches every word in any order, and by level", () => {
    expect(search("cheap 3d printed beginner robot", libreRover)).toBe(true);
    expect(search("beginner", libreRover)).toBe(true);
    expect(search("beginner", pingti)).toBe(false);
    expect(search("kiwi", "LeKiwi\nA mobile base")).toBe(true);
  });

  it("never matches a word for the same thing inside another word", () => {
    // "car" is a word for rover, but not inside "carbon".
    expect(search("car", "A carbon-fibre frame")).toBe(true); // typed: anywhere
    expect(matchesWords("A carbon-fibre frame", ["rover"])).toBe(false);
  });
});

describe("words too common in software to stand for something else", () => {
  it("a programming class is not a classroom, and 'easy to use' is not for beginners", () => {
    expect(
      search("classroom", "class_loader\nLoads C++ classes at run time"),
    ).toBe(false);
    expect(search("beginner", "MoveIt\nEasy to use motion planning")).toBe(
      false,
    );
  });
});
