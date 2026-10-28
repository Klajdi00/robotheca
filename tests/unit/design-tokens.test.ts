import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// Reads the token values written in docs/DESIGN.md and checks that
// src/app/globals.css defines the same ones, so the two cannot drift apart.

const root = path.resolve(import.meta.dirname, "../..");
const design = readFileSync(path.join(root, "docs/DESIGN.md"), "utf8");
const css = readFileSync(path.join(root, "src/app/globals.css"), "utf8");

function cssVar(name: string, source = css) {
  const match = source.match(new RegExp(`--${name}:\\s*([^;]+);`));
  return match?.[1].trim().toLowerCase();
}

/** The dark theme's block (the redesign, 2026-10-28). */
const darkCss =
  css.match(/:root\[data-theme="dark"\]\s*\{([^}]*)\}/)?.[1] ?? "";

/** Dark values from the tables: the hexes after "dark" in a value. */
function designDarkColors() {
  const tokens = new Map<string, string>();
  for (const line of design.split("\n")) {
    const cells = line.split("|").map((cell) => cell.trim());
    if (cells.length < 4 || !/^[a-z][a-z0-9-]*$/.test(cells[1])) continue;
    const [, token, value] = cells;
    const dark = value.split(/\bdark\b/)[1];
    if (!dark) continue;
    const hexes = [...dark.matchAll(/#[0-9a-f]{6}/gi)].map((m) => m[0]);
    if (dark.trim().startsWith("bg ")) {
      tokens.set(`${token}-bg`, hexes[0]);
      tokens.set(token, hexes[1]);
    } else if (dark.includes("hover")) {
      tokens.set(token, hexes[0]);
      tokens.set(`${token}-hover`, hexes[1]);
    } else {
      tokens.set(token, hexes[0]);
    }
  }
  return tokens;
}

/** Color tokens from the markdown tables: `| token | value | use |`. */
function designColors() {
  const tokens = new Map<string, string>();
  for (const line of design.split("\n")) {
    const cells = line.split("|").map((cell) => cell.trim());
    if (cells.length < 4 || !/^[a-z][a-z0-9-]*$/.test(cells[1])) continue;
    const [, token, value] = cells;
    const hexes = [...value.matchAll(/#[0-9a-f]{6}/gi)].map((m) => m[0]);
    if (hexes.length === 0) continue;

    if (value.startsWith("bg ")) {
      // `success | bg #12321F / text #9BE3B5`
      tokens.set(`${token}-bg`, hexes[0]);
      tokens.set(token, hexes[1]);
    } else if (value.includes("hover")) {
      // `link | #6EA8FF (hover #A9CBFF)`
      tokens.set(token, hexes[0]);
      tokens.set(`${token}-hover`, hexes[1]);
    } else {
      tokens.set(token, hexes[0]);
    }
  }
  return tokens;
}

const pillTokens: Record<string, string> = {
  Humanoid: "humanoid",
  Quadruped: "quadruped",
  "Robot arm": "arm",
  Wheeled: "wheeled",
  Drone: "drone",
  "3D printable": "printable",
};

describe("design tokens match docs/DESIGN.md", () => {
  const colors = designColors();

  it("finds the color tables in DESIGN.md", () => {
    expect(colors.size).toBeGreaterThanOrEqual(24);
  });

  it.each([...colors])("color %s is %s", (token, hex) => {
    expect(cssVar(`color-${token}`)).toBe(hex.toLowerCase());
  });

  const darkColors = designDarkColors();

  it("finds a dark value for every color of the tables", () => {
    expect([...darkColors.keys()].sort()).toEqual([...colors.keys()].sort());
  });

  it.each([...darkColors])("dark color %s is %s", (token, hex) => {
    expect(cssVar(`color-${token}`, darkCss)).toBe(hex.toLowerCase());
  });

  it("accent color", () => {
    const accent = design.match(/accent:\s*(#[0-9a-f]{6})/i)?.[1];
    expect(accent).toBeDefined();
    expect(cssVar("color-accent")).toBe(accent?.toLowerCase());
  });

  it("category pill colors", () => {
    const pills = [
      ...design.matchAll(/([A-Za-z0-9 ]+?) (#[0-9A-F]{6})\/(#[0-9A-F]{6})/g),
    ];
    expect(pills).toHaveLength(Object.keys(pillTokens).length);
    for (const [, label, bg, text] of pills) {
      const token = pillTokens[label.trim()];
      expect(token, `unknown pill "${label.trim()}"`).toBeDefined();
      expect(cssVar(`color-pill-${token}-bg`)).toBe(bg.toLowerCase());
      expect(cssVar(`color-pill-${token}`)).toBe(text.toLowerCase());
    }
  });

  it("radii", () => {
    const line = design.match(/Radius:(.*)/)?.[1] ?? "";
    const px = (word: string) =>
      line.match(new RegExp(`${word}[a-z ]* (\\d+px)`))?.[1];
    expect(cssVar("radius-chip")).toBe(px("chips"));
    expect(cssVar("radius-button")).toBe(px("buttons"));
    expect(cssVar("radius-input")).toBe(px("buttons"));
    expect(cssVar("radius-card")).toBe(px("cards"));
    expect(cssVar("radius-panel")).toBe(px("panels"));
  });

  it("page max width", () => {
    const width = design.match(/Page max width (\d+px)/)?.[1];
    expect(cssVar("container-page")).toBe(width);
  });
});
