import { describe, expect, it } from "vitest";
import { outcomeEmail, statementEmail } from "@/lib/reports/decide";
import {
  type DecisionInput,
  validateDecision,
} from "@/lib/reports/decide-options";

// Decisions on reports (public beta step 3): DSA Art. 16(5) and 17(3).

const unpublish: DecisionInput = {
  action: "UNPUBLISH",
  change: "",
  ground: "ILLEGAL",
  groundDetail: "Copyright: the meshes are the reporter's own design.",
  facts: "The reporter showed their 2024 repository with the same meshes.",
};

describe("a decision's fields", () => {
  it("a restriction needs a ground, the law or rule, and the facts", () => {
    expect(validateDecision(unpublish)).toEqual({});
    expect(
      Object.keys(
        validateDecision({ ...unpublish, ground: "", groundDetail: "x" }),
      ).sort(),
    ).toEqual(["ground", "groundDetail"]);
    expect(
      validateDecision({ ...unpublish, facts: "short" }).facts,
    ).toBeDefined();
  });

  it("no action needs only the facts; another change says what changed", () => {
    expect(
      validateDecision({
        ...unpublish,
        action: "NO_ACTION",
        ground: "",
        groundDetail: "",
      }),
    ).toEqual({});
    expect(validateDecision({ ...unpublish, action: "OTHER" }).change).toBe(
      "Say what you changed.",
    );
    expect(
      validateDecision({ ...unpublish, action: "DELETE" }).action,
    ).toBeDefined();
  });
});

describe("the emails", () => {
  it("the statement of reasons holds every element of Art. 17(3)", () => {
    const { text, subject, tag } = statementEmail("owner@example.com", {
      decisionId: "d1",
      robotName: "Arm",
      url: "https://robotheca.org/robots/arm",
      action: "UNPUBLISH",
      change: null,
      ground: "ILLEGAL",
      groundDetail: unpublish.groundDetail,
      facts: unpublish.facts,
      onReport: true,
    });
    expect(subject).toContain("a decision and its reasons");
    expect(tag).toBe("moderation");
    // (a) what was done, its scope and duration
    expect(text).toContain("We unpublished the page");
    expect(text).toContain(
      "anywhere in the world, until the problem is solved",
    );
    // (b) the facts, and that it came from a report (the notifier kept private)
    expect(text).toContain(unpublish.facts);
    expect(text).toContain("we do not share who sent it");
    // (c) no automated means
    expect(text).toContain("no automated system was used");
    // (d) the legal ground
    expect(text).toContain("we consider the content illegal");
    expect(text).toContain(unpublish.groundDetail);
    // (f) redress
    expect(text).toContain("reply to this email within six months");
    expect(text).toContain("go to court");
  });

  it("the statement names the terms when they are the ground", () => {
    const { text } = statementEmail("owner@example.com", {
      decisionId: "d2",
      robotName: "Arm",
      url: "u",
      action: "OTHER",
      change: "the photo is removed",
      ground: "TERMS",
      groundDetail: "What you may add: no weapons.",
      facts: "x".repeat(30),
      onReport: false,
    });
    expect(text).toContain("We changed the page");
    expect(text).toContain("the photo is removed");
    expect(text).toContain("against our terms of use");
    expect(text).toContain("our own review, without a report");
  });

  it("the person who reported hears the outcome, with redress (Art. 16(5))", () => {
    const { text, html } = outcomeEmail("ana@example.com", {
      reportId: "r1",
      reason: "A scam or fraud",
      robotName: 'Arm <b>"x"</b>',
      url: "https://robotheca.org/robots/arm",
      action: "NO_ACTION",
      change: null,
      facts: "The page only links to the creator's own shop.",
    });
    expect(text).toContain("We took no action");
    expect(text).toContain("The page only links");
    expect(text).toContain("reply to this email within six months");
    expect(html).not.toContain("<b>");
  });
});
