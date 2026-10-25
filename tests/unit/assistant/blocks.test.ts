import { describe, expect, it } from "vitest";
import { answerBlocks, inline } from "@/lib/assistant/blocks";
import { readEvents } from "@/lib/assistant/events";

// The chat's layout of an answer, and its reading of the server's events
// (the owner, 2026-10-25).

describe("answerBlocks", () => {
  it("puts each general tip in its own box", () => {
    expect(
      answerBlocks(
        "LeKiwi uses a 12V battery.\n\nGeneral tip: a converter lowers the voltage.",
      ),
    ).toEqual([
      {
        type: "text",
        lines: [[{ text: "LeKiwi uses a 12V battery.", bold: false }]],
      },
      {
        type: "tip",
        label: "General tip",
        blocks: [
          {
            type: "text",
            lines: [[{ text: "a converter lowers the voltage.", bold: false }]],
          },
        ],
      },
    ]);
    expect(
      answerBlocks("**Conseil général :** soudez avec soin.")[0],
    ).toMatchObject({ type: "tip", label: "Conseil général" });
  });

  it("reads numbered and bulleted lists, and bold names", () => {
    const [intro, list] = answerBlocks(
      "Three options:\n1. **LibreRover**: €17–€27.\n2. **MARPY**: $40–$55.",
    );
    expect(intro).toMatchObject({ type: "text" });
    expect(list).toEqual({
      type: "list",
      ordered: true,
      items: [
        [
          { text: "LibreRover", bold: true },
          { text: ": €17–€27.", bold: false },
        ],
        [
          { text: "MARPY", bold: true },
          { text: ": $40–$55.", bold: false },
        ],
      ],
    });
    expect(answerBlocks("- one\n* two")[0]).toMatchObject({
      type: "list",
      ordered: false,
    });
  });

  it("never shows a stray marker", () => {
    expect(inline("**unclosed bold")).toEqual([
      { text: "unclosed bold", bold: false },
    ]);
  });
});

describe("readEvents", () => {
  it("reads whole events and keeps a cut one for the next chunk", () => {
    const first = readEvents(
      'data: {"type":"text","text":"A servo "}\n\ndata: {"type":"te',
    );
    expect(first.events).toEqual([{ type: "text", text: "A servo " }]);
    const second = readEvents(
      `${first.rest}xt","text":"turns."}\n\ndata: {"type":"reset"}\n\ndata: {"type":"final","response":{"status":"failed"}}\n\n`,
    );
    expect(second.events).toEqual([
      { type: "text", text: "turns." },
      { type: "reset" },
      { type: "final", response: { status: "failed" } },
    ]);
    expect(second.rest).toBe("");
  });

  it("leaves out what is not one of its events", () => {
    expect(readEvents(': ping\n\ndata: {"type":"other"}\n\n').events).toEqual(
      [],
    );
  });
});
