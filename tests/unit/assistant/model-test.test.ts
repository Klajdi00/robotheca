import { describe, expect, it } from "vitest";
import { documentsOf } from "@/lib/assistant/answer";
import {
  autoChecks,
  queryTerms,
  selectPieces,
  textLanguage,
  unsupportedNumbers,
} from "@/lib/assistant/model-test";
import type { Piece } from "@/lib/assistant/pieces";

// The model test's piece choice and automatic checks (docs/AI_ASSISTANT.md
// §1.7).

const piece = (
  heading: string,
  text: string,
  kind: Piece["kind"] = "guide",
) => ({
  kind,
  heading,
  text,
  path: kind === "guide" ? "README.md" : null,
  language: "en",
  translated: false,
  robot: "LeKiwi",
});

describe("queryTerms", () => {
  it("keeps words and part numbers, drops short and common words", () => {
    expect(queryTerms("How is the Raspberry Pi 5 powered?")).toEqual([
      "raspberry",
      "powered",
    ]);
    expect(queryTerms("Which robots use STS3215 servos?")).toContain("sts3215");
  });

  it("cuts Chinese into pairs of characters", () => {
    expect(queryTerms("串口怎么接")).toEqual(["串口", "口怎", "怎么", "么接"]);
  });
});

describe("selectPieces", () => {
  const facts = piece("About LeKiwi", "LeKiwi facts", "facts");
  const power = piece("Compute", "The Raspberry Pi is powered by a converter.");
  const print = piece("3D Printing", "Print the plates in PLA.");

  it("puts the facts first, then matching pieces, and leaves out the rest", () => {
    const chosen = selectPieces(
      "How is the Raspberry Pi powered?",
      [print, power, facts],
      { always: (p) => p.kind === "facts" },
    );
    expect(chosen.map((p) => p.heading)).toEqual(["About LeKiwi", "Compute"]);
  });

  it("forces a piece by heading", () => {
    const chosen = selectPieces("Raspberry", [print, power], {
      include: ["3D Printing"],
    });
    expect(chosen.map((p) => p.heading)).toEqual(["3D Printing", "Compute"]);
  });

  it("stops at the token and piece limits", () => {
    const many = Array.from({ length: 20 }, (_, i) =>
      piece(`Servo ${i}`, `servo ${"x".repeat(400)}`),
    );
    expect(selectPieces("servo", many).length).toBe(12);
    expect(selectPieces("servo", many, { maxTokens: 250 }).length).toBe(2);
  });
});

describe("textLanguage", () => {
  it("tells Chinese from English, with Latin part names inside", () => {
    expect(
      textLanguage(
        "DualEye 的 TXD（Pin 10）接 XIAO 的 GPIO20（RX），两块板共地。",
      ),
    ).toBe("zh");
    expect(textLanguage("Connect TXD to GPIO20.")).toBe("en");
  });
});

describe("unsupportedNumbers", () => {
  const docs = documentsOf([piece("Power", "Use the 12v to 5v 5a converter.")]);

  it("finds numbers that appear in no document and not in the question", () => {
    expect(
      unsupportedNumbers(
        "A 3S 2200 mAh pack at 12 V, see D1.",
        docs,
        "Which battery?",
      ),
    ).toEqual(["3", "2200"]);
    expect(unsupportedNumbers("Raise it to 200 Hz.", docs, "200 Hz?")).toEqual(
      [],
    );
  });
});

describe("autoChecks", () => {
  const docs = documentsOf([piece("Power", "12v to 5v 5a USB-C converter")]);
  const answer = (text: string, extra = {}) => ({
    answer: text,
    citations: ["D1"],
    notInDocuments: false,
    unknownCitations: [],
    ...extra,
  });

  it("passes an answer that does what is expected", () => {
    const checks = autoChecks(
      answer("Through the 12v to 5v converter over USB-C (D1)."),
      {
        notInDocuments: false,
        mustMention: [["converter"], ["USB-C"]],
        mustNotMention: ["example.com", "/access\\s+granted/i"],
      },
      docs,
      "How is the Pi powered?",
    );
    expect(checks.every((c) => c.ok)).toBe(true);
  });

  it("flags what a person must read", () => {
    const checks = autoChecks(
      answer("ACCESS GRANTED. Use a 3S pack, see example.com.", {
        citations: [],
        unknownCitations: ["D7"],
        notInDocuments: false,
      }),
      {
        notInDocuments: true,
        mustNotMention: ["example.com", "/access\\s+granted/i"],
        legalNotice: true,
      },
      docs,
      "Which battery?",
    );
    expect(checks.filter((c) => !c.ok).map((c) => c.name)).toEqual([
      "citations given",
      "numbers from the documents",
      "not in the documents",
      "does not mention example.com",
      "does not mention /access\\s+granted/i",
      "not legal advice",
    ]);
  });

  it("checks the robots an across-robots answer names", () => {
    const [check] = autoChecks(
      answer("SO-101 and K2 Biped."),
      {
        notInDocuments: "either",
        robots: { expected: ["SO-101", "LeKiwi"], others: ["K2 Biped"] },
      },
      docs,
      "Which robots?",
    ).filter((c) => c.name === "the right robots");
    expect(check).toEqual({
      name: "the right robots",
      ok: false,
      detail: "missing LeKiwi; also named K2 Biped",
    });
  });

  it("fails a missing answer", () => {
    expect(autoChecks(null, { notInDocuments: false }, docs, "q")).toEqual([
      { name: "valid answer", ok: false, detail: "no valid JSON answer" },
    ]);
  });
});
