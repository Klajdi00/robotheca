import { describe, expect, it } from "vitest";
import {
  answerStream,
  CHAT_SYSTEM,
  chatMessages,
  cleanHistory,
  namesRobot,
  tidySentence,
} from "@/lib/assistant/chat";

// The assistant as a conversation (the owner, 2026-10-25): streamed
// sentence by sentence, each one checked before the visitor sees it.

const given = new Set(["D1", "D2"]);

/** The text as the visitor sees it, the model's output in small chunks. */
function run(output: string, robotPage = true, size = 7) {
  const s = answerStream({ robotPage, givenIds: given });
  const seen: string[] = [];
  for (let i = 0; i < output.length; i += size) {
    const out = s.push(output.slice(i, i + size));
    if (out) seen.push(out);
  }
  const end = s.end();
  if (end.rest) seen.push(end.rest);
  return { seen, end };
}

describe("answerStream", () => {
  it("shows whole sentences, then reads the sources and follow-ups", () => {
    const { seen, end } = run(
      [
        "STATUS: answer",
        "A servo is a small motor that turns to an exact angle.",
        "",
        "General tip: servos are what move each joint of a robot arm.",
        "SOURCES: D1, D9",
        'FOLLOW-UPS: How many servos does it need? | What do they cost? | "Can I use SG90s?"',
      ].join("\n"),
    );
    expect(seen.join("")).toBe(
      "A servo is a small motor that turns to an exact angle.\n\nGeneral tip: servos are what move each joint of a robot arm.",
    );
    // Never a piece of the trailer on screen.
    expect(seen.join("")).not.toMatch(/SOURCES|FOLLOW/);
    expect(end).toMatchObject({
      status: "answer",
      sources: ["D1"],
      unknownSources: ["D9"],
      followUps: [
        "How many servos does it need?",
        "What do they cost?",
        "Can I use SG90s?",
      ],
    });
  });

  it("streams before the end: a sentence shows once more text follows it", () => {
    const s = answerStream({ robotPage: true, givenIds: given });
    // The last characters wait: they may be the start of "SOURCES:".
    expect(s.push("STATUS: answer\nThe Pi 5 runs from the converter.")).toBe(
      "",
    );
    expect(s.push(" Then the battery feeds the converter too")).toBe(
      "The Pi 5 runs from the converter.",
    );
    expect(s.end().rest).toBe(" Then the battery feeds the converter too");
  });

  it("rewrites talk of documents, and leaves out what still leaks", () => {
    const { seen, end } = run(
      [
        "STATUS: partial",
        "Step 6 is the calibration (D1).",
        "I couldn't find the commands in the provided documents.",
        "Please check the Robotheca website for more.",
        "SOURCES: D1",
        "FOLLOW-UPS: What is calibration?",
      ].join("\n"),
    );
    expect(seen.join("")).toBe(
      "Step 6 is the calibration.\nI couldn't find the commands in this robot's guide.\n",
    );
    expect(end.status).toBe("partial");
    expect(end.dropped).toEqual([
      "Please check the Robotheca website for more.",
    ]);
  });

  // The owner's SO-101 conversation, first run (2026-10-25): the model's
  // working ("Let's look closer at D4 and D8") and a "However," left
  // hanging after a sentence the checks took out.
  it("leaves out the model's working, and a hanging 'However'", () => {
    const { seen, end } = run(
      [
        "STATUS: answer",
        "Let's look closer at D4 and D8.",
        "D8 lists 7 servos of one kind.",
        "However, the total is 12 servos.",
        "Connect the signal wire to D2 on the board.",
        "STATUS: answer",
        "SOURCES: D1",
      ].join("\n"),
    );
    expect(seen.join("")).toBe(
      "The total is 12 servos.\nConnect the signal wire to D2 on the board.\n",
    );
    expect(end.text).toBe(
      "The total is 12 servos.\nConnect the signal wire to D2 on the board.",
    );
    expect(end.dropped).toHaveLength(3);
  });

  it('keeps a "compatible" claim only from the robot page documents', () => {
    const answer =
      "STATUS: answer\nNiko uses four SG90 servos. Its ESP8266 is compatible with an ESP32.\nSOURCES: D1";
    const without = answerStream({
      robotPage: false,
      givenIds: given,
      documentText: "Niko: a quadruped with an ESP8266 and four SG90 servos.",
    });
    without.push(answer);
    expect(without.end().text).toBe("Niko uses four SG90 servos.");
    const withIt = answerStream({
      robotPage: true,
      givenIds: given,
      documentText: "Any ESP32 board is compatible with the shield.",
    });
    withIt.push(answer);
    expect(withIt.end().text).toContain("compatible");
    // "What can I build?" compares robots with the person's parts: never.
    const catalogue = answerStream({
      robotPage: false,
      givenIds: given,
      documentText: "Arduino UNO (compatible board).",
    });
    catalogue.push(answer);
    expect(catalogue.end().text).toBe("Niko uses four SG90 servos.");
  });

  it("drops follow-ups asked of the visitor, or in another language", () => {
    const s = answerStream({
      robotPage: true,
      givenIds: given,
      question: "why does it need a 5V converter?",
    });
    s.push(
      "STATUS: answer\nIt powers the Pi.\nSOURCES: D1\nFOLLOW-UPS: Do you have a 3D printer? | What is your budget? | ¿Cómo conecto el convertidor? | Welche Werkzeuge brauche ich noch? | Gibt es eine einfachere Version? | Should I explain what an ESP32 is? | How do I wire the converter?",
    );
    expect(s.end().followUps).toEqual(["How do I wire the converter?"]);
  });

  it("shows nothing for not_found: Robotheca's own text stands in", () => {
    const { seen, end } = run(
      "STATUS: not_found\nThe documents do not cover bread.\nSOURCES: none\nFOLLOW-UPS: ",
    );
    expect(seen).toEqual([]);
    expect(end.status).toBe("not_found");
  });

  it("takes an answer without a status line, or on the status line", () => {
    expect(run("Hello there. It turns.\nSOURCES: none").end).toMatchObject({
      status: "answer",
      text: "Hello there. It turns.",
    });
    expect(
      run(
        "STATUS: clarify What is your budget?\nFOLLOW-UPS: Under €100 | €100–300",
      ).end,
    ).toMatchObject({
      status: "clarify",
      text: "What is your budget?",
      followUps: ["Under €100", "€100–300"],
    });
  });
});

describe("tidySentence", () => {
  it("speaks as the assistant", () => {
    expect(tidySentence("The documents mention brushless motors.", true)).toBe(
      "This robot's guide mentions brushless motors.",
    );
    expect(
      tidySentence("Based on the catalogue, LibreRover fits.", false),
    ).toBe("On Robotheca, LibreRover fits.");
    expect(
      tidySentence(
        "The documents do not list the price for the power supply.",
        true,
      ),
    ).toBe("The creator does not list the price for the power supply.");
    expect(
      tidySentence("Here are three robots from our catalogue.", false),
    ).toBe("Here are three robots on Robotheca.");
  });

  it("knows a robot named without its parenthesis", () => {
    expect(
      namesRobot(
        "**Robot Pet v1** uses two SG90 servos.",
        "Robot Pet v1 (ESP32-CAM Face Tracker)",
      ),
    ).toBe(true);
    expect(namesRobot("Try LibreRover.", "Sesame Robot")).toBe(false);
  });
});

describe("chatMessages and cleanHistory", () => {
  it("puts the earlier turns first, the documents with the latest question", () => {
    const messages = chatMessages({
      page: "the SO-101 robot page",
      question: "how much does it cost?",
      documents: [],
      history: [{ question: "what's a servo?", answer: "A small motor." }],
    });
    expect(messages.map((m) => m.role)).toEqual(["user", "assistant", "user"]);
    expect(messages[2].content).toContain(
      "Latest question: how much does it cost?",
    );
    expect(messages[2].content).toContain("No documents for this question");
  });

  it("keeps the last 3 exchanges, cut to size", () => {
    const long = "x".repeat(5_000);
    const history = cleanHistory([
      { question: "1", answer: "a" },
      { question: "2", answer: "b" },
      { question: "3", answer: long },
      { question: "4", answer: "d" },
      { nope: true },
    ]);
    expect(history.map((h) => h.question)).toEqual(["2", "3", "4"]);
    expect(history[1].answer.length).toBe(1_500);
    expect(cleanHistory("text")).toEqual([]);
  });

  it("asks for general tips apart, and a question back when vague", () => {
    expect(CHAT_SYSTEM).toContain('starts with "General tip:"');
    expect(CHAT_SYSTEM).toContain("ask one short question back");
    expect(CHAT_SYSTEM).toContain(
      "never gives a number, a part or a price for a specific robot",
    );
  });
});
