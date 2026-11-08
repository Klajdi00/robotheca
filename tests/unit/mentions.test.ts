import { describe, expect, it } from "vitest";
import {
  MAX_QUOTE,
  mentionedBy,
  readMentionForm,
  shownQuote,
} from "@/lib/mentions";

// Mentions of Robotheca (the owner, 2026-11-06, item 4b).

const form = (fields: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(fields)) f.set(k, v);
  return f;
};

const good = {
  date: "2026-11-02",
  name: "Weekly Robotics",
  title: "Weekly Robotics #383",
  url: "https://www.weeklyrobotics.com/weekly-robotics-383",
};

describe("readMentionForm", () => {
  it("reads a mention with its fields tidied", () => {
    const read = readMentionForm(
      form({ ...good, name: "  Weekly   Robotics ", person: "on" }),
    );
    expect(read).toEqual({
      ok: true,
      mention: {
        ...good,
        person: true,
        language: null,
        quote: null,
        quoteAllowedOn: null,
      },
    });
  });

  it("refuses a missing day, a plain-http address and a long quote", () => {
    const read = readMentionForm(
      form({
        ...good,
        date: "2 Nov",
        url: "http://example.com/post",
        quote: "x".repeat(MAX_QUOTE + 1),
      }),
    );
    expect(read.ok).toBe(false);
    expect(Object.keys((read as { errors: object }).errors).sort()).toEqual([
      "date",
      "quote",
      "url",
    ]);
  });

  it("refuses a yes without a quote", () => {
    const read = readMentionForm(
      form({ ...good, quoteAllowedOn: "2026-11-06" }),
    );
    expect(read).toMatchObject({
      ok: false,
      errors: { quoteAllowedOn: expect.any(String) },
    });
  });
});

describe("shownQuote", () => {
  it("shows a quote only with the recorded yes", () => {
    expect(
      shownQuote({ quote: "A great idea.", quoteAllowedOn: null }),
    ).toBeNull();
    expect(
      shownQuote({
        quote: "A great idea.",
        quoteAllowedOn: new Date("2026-11-06"),
      }),
    ).toBe("A great idea.");
  });
});

describe("mentionedBy", () => {
  it("names the footer's outlets once, in the owner's order (2026-11-08)", () => {
    expect(
      mentionedBy([
        { name: "RoboActu" },
        { name: "Weekly Robotics" },
        { name: "Robonews" },
        { name: "ROS News" },
        { name: "RoboActu" },
      ]),
    ).toEqual({
      names: ["ROS News", "Weekly Robotics", "RoboActu"],
      more: false,
    });
  });

  it("leaves out a footer name with no mention yet, then …", () => {
    expect(mentionedBy([{ name: "RoboActu" }])).toEqual({
      names: ["RoboActu"],
      more: false,
    });
    expect(
      mentionedBy(
        [{ name: "A" }, { name: "B" }, { name: "C" }],
        ["C", "B", "A"],
        2,
      ),
    ).toEqual({ names: ["C", "B"], more: true });
  });
});
