import { describe, expect, it } from "vitest";
import { aboutPrompt, checkAbout } from "@/lib/describe/about";
import { translatePieces } from "@/lib/describe/translate";
import { LlmError, type LlmProvider } from "@/lib/llm";

const SOURCE = "使用 12 个舵机，ESP32 主控，3.7V 电池。打印约 1,200 分钟。";

describe("Robotheca's facts", () => {
  it("keeps plain notes whose numbers the documents state", () => {
    const about = checkAbout(
      {
        capabilities: [
          "Walks on four legs   with 12 servos.",
          "Lifts 999 kg.",
          "Walks on four legs with 12 servos.",
        ],
        electronics: ["ESP32 board", "A 3.7V battery", 42],
        wiring: ["Pinout at https://evil.example/pins", "See www.shop.cn"],
        how_to_run: ["printing takes 1,200 minutes."],
      },
      SOURCE,
    );
    expect(about).toEqual({
      capabilities: ["Walks on four legs with 12 servos."],
      electronics: ["ESP32 board", "A 3.7V battery"],
      wiring: [],
      howToRun: ["Printing takes 1,200 minutes."],
      dropped: 1,
    });
  });

  it("survives a broken answer", () => {
    expect(checkAbout(null, SOURCE)).toEqual({
      capabilities: [],
      electronics: [],
      wiring: [],
      howToRun: [],
      dropped: 0,
    });
  });

  it("marks the documents as untrusted and stays within its budget", () => {
    const prompt = aboutPrompt({
      repository: "https://github.com/a/b",
      description: null,
      documents: [
        ["README.md", "一".repeat(29_000)],
        ["docs/guide.md", "二".repeat(5_000)],
      ],
      files: ["Code: C++ (2 files)"],
    });
    expect(prompt).toContain("<<<DOCUMENT README.md");
    expect(prompt).toContain("<<<DOCUMENT docs/guide.md");
    expect(prompt.match(/[一二]/g)!.length).toBe(30_000);
  });
});

describe("translating a guide", () => {
  const provider = (answers: string[]): LlmProvider => ({
    name: "test",
    extract: () => Promise.reject(new Error("not used")),
    async complete() {
      return {
        text: answers.shift() ?? "",
        usage: {
          provider: "test",
          model: "m",
          inputTokens: 10,
          outputTokens: 5,
        },
      };
    },
  });

  it("keeps a section in the original when both answers add a link", async () => {
    const result = await translatePieces(
      provider([
        "```markdown\n# Assembly\n\n![Robot](media/dog.jpg)\n```",
        "Buy it [here](https://evil.example).",
        "Buy it [there](https://evil.example).",
      ]),
      "README.md",
      "zh",
      ["# 组装\n\n![整机](media/dog.jpg)", "## 购买\n\n在淘宝购买。"],
    );
    expect(result.sections).toEqual([
      { text: "# Assembly\n\n![Robot](media/dog.jpg)", translated: true },
      {
        text: "## 购买\n\n在淘宝购买。",
        translated: false,
        problem: "new_links",
      },
    ]);
    expect(result.text).toBe(
      "# Assembly\n\n![Robot](media/dog.jpg)\n\n## 购买\n\n在淘宝购买。",
    );
    expect(result.untranslated).toBe(1);
    // Three answers: the refused section was asked for twice.
    expect(result.usage).toEqual({
      provider: "test",
      model: "m",
      inputTokens: 30,
      outputTokens: 15,
    });
  });

  it("asks once more when an answer is refused", async () => {
    const result = await translatePieces(
      provider(["", "## Buying\n\nBuy it on Taobao."]),
      "README.md",
      "zh",
      ["## 购买\n\n在淘宝购买。"],
    );
    expect(result.sections).toEqual([
      { text: "## Buying\n\nBuy it on Taobao.", translated: true },
    ]);
  });

  it("leaves a cut-off section in the original, and goes on", async () => {
    let calls = 0;
    const result = await translatePieces(
      {
        name: "test",
        extract: () => Promise.reject(new Error("not used")),
        async complete() {
          calls++;
          if (calls <= 2) throw new LlmError("invalid_output", "cut off");
          return {
            text: "## Next",
            usage: {
              provider: "test",
              model: "m",
              inputTokens: 1,
              outputTokens: 1,
            },
          };
        },
      },
      "README.md",
      "zh",
      ["## 很长", "## 下一节"],
    );
    expect(result.sections.map((s) => [s.translated, s.problem])).toEqual([
      [false, "cut_off"],
      [true, undefined],
    ]);
  });
});
