import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// /.well-known/security.txt (RFC 9116, public beta step 5, 2026-10-14): the
// app serves public/'s copy and the GitHub Pages site serves site/'s until
// the move. Both must say the same thing. The Expires check fails 30 days
// before the date passes, so the file is renewed before it goes stale.

const root = path.resolve(import.meta.dirname, "../..");
const read = (file: string) =>
  readFileSync(path.join(root, file), "utf8").replace(/\r\n/g, "\n");
const app = read("public/.well-known/security.txt");
const site = read("site/.well-known/security.txt");

const DAY = 24 * 60 * 60 * 1000;

/** Field lines as [name, value]; comments (#) and blank lines skipped. */
function fields(text: string) {
  return text
    .split("\n")
    .filter((line) => line.trim() !== "" && !line.startsWith("#"))
    .map((line) => {
      const match = line.match(/^([A-Za-z-]+): (.+)$/);
      if (!match) throw new Error(`Not a field or a comment: ${line}`);
      return [match[1].toLowerCase(), match[2].trim()] as const;
    });
}

function values(name: string) {
  return fields(app)
    .filter(([field]) => field === name)
    .map(([, value]) => value);
}

describe("security.txt", () => {
  it("is the same in the app and on the static site", () => {
    expect(site).toBe(app);
  });

  it("has a contact address", () => {
    expect(values("contact")).toEqual(["mailto:contact@robotheca.org"]);
  });

  it("names its languages once", () => {
    expect(values("preferred-languages")).toEqual(["en, fr"]);
  });

  it("gives its canonical address", () => {
    expect(values("canonical")).toEqual([
      "https://robotheca.org/.well-known/security.txt",
    ]);
  });

  it("expires once, in RFC 3339 format, at least 30 days ahead", () => {
    const expires = values("expires");
    expect(expires).toHaveLength(1);
    expect(expires[0]).toMatch(
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/,
    );
    const left = Date.parse(expires[0]) - Date.now();
    expect(
      left,
      "security.txt expires within 30 days: set a new Expires date in both files",
    ).toBeGreaterThan(30 * DAY);
    // RFC 9116 §2.5.5 recommends less than a year ahead.
    expect(left).toBeLessThan(366 * DAY);
  });
});
