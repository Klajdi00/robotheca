import { describe, expect, it } from "vitest";
import {
  checkTranslation,
  decodeRepoText,
  guideFiles,
  guideLanguage,
  linkTargets,
  splitMarkdown,
} from "@/lib/robots/guide";
import { guideReuseAllowed } from "@/lib/robots/guide-rights";

describe("the guide's files", () => {
  it("takes the README GitHub shows, an English one beside it, and guide documents", () => {
    expect(
      guideFiles([
        ["README.md", 900],
        ["README_EN.md", 800],
        ["docs/组装教程.md", 400],
        ["docs/wiring.md", 300],
        ["docs/changelog.md", 300],
        ["firmware/lib/vendor/guide.md", 300],
        ["hardware/assembly/guide.md", 300],
        ["notes/empty-guide.md", 0],
        ["docs/huge-manual.md", 900_000],
      ]),
    ).toEqual({
      readme: "README.md",
      englishReadme: "README_EN.md",
      docs: [
        "docs/wiring.md",
        "docs/组装教程.md",
        "hardware/assembly/guide.md",
      ],
    });
  });

  it("works without a README", () => {
    expect(guideFiles([["src/main.c", 10]])).toEqual({
      readme: null,
      englishReadme: null,
      docs: [],
    });
    expect(guideFiles([["readme.zh-CN.md", 10]]).readme).toBe(
      "readme.zh-CN.md",
    );
  });
});

describe("the guide's language", () => {
  it("knows Chinese, Japanese and Korean from English", () => {
    expect(
      guideLanguage(
        "# 小狗机器人\n这是一个桌面四足机器狗，使用舵机，可以行走、转身和跳舞。",
      ),
    ).toBe("zh");
    expect(
      guideLanguage(
        "# ロボット\nこのロボットはサーボモーターで歩きます。組み立て方を説明します。",
      ),
    ).toBe("ja");
    expect(
      guideLanguage(
        "# 로봇 개\n이 로봇은 열두 개의 서보 모터로 걷고 춤을 춥니다. 조립 방법을 설명합니다.",
      ),
    ).toBe("ko");
    expect(
      guideLanguage(
        "# Desk arm\nA small arm you print yourself. Build it in a weekend.",
      ),
    ).toBeNull();
  });

  it("ignores code, links and a few Chinese words in English text", () => {
    const english = [
      "# Robot dog (机器狗)",
      "An open robot dog you print and build at home with twelve servos.",
      "It walks, turns, dances and follows you around the house.",
      "```c",
      "// 中文注释 中文注释 中文注释 中文注释 中文注释 中文注释",
      "```",
      "[教程](https://example.com/中文中文中文中文中文中文中文中文中文中文)",
    ].join("\n");
    expect(guideLanguage(english)).toBeNull();
  });
});

describe("cutting a guide into pieces", () => {
  const section = (n: number, size: number) =>
    `## Step ${n}\n\n${"组装零件。".repeat(size / 5)}\n`;

  it("keeps a short text whole", () => {
    expect(splitMarkdown("# A\n\ntext", 100)).toEqual(["# A\n\ntext"]);
  });

  it("cuts at headings and gives the text back", () => {
    const text = [section(1, 300), section(2, 300), section(3, 300)].join("\n");
    const pieces = splitMarkdown(text, 500);
    expect(pieces.length).toBeGreaterThan(1);
    expect(pieces.every((p) => p.length <= 500)).toBe(true);
    expect(pieces.slice(1).every((p) => p.startsWith("## Step"))).toBe(true);
    expect(pieces.join("\n")).toBe(text);
  });

  it("never cuts inside a code block that fits", () => {
    const code = "```cpp\nint a = 1;\n\nint b = 2;\n```";
    const text = `${"文字。".repeat(30)}\n\n${code}\n\n${"文字。".repeat(30)}`;
    const pieces = splitMarkdown(text, 120);
    expect(pieces.some((p) => p.includes(code))).toBe(true);
    expect(pieces.join("\n")).toBe(text);
  });

  it("cuts a block too long between its lines", () => {
    const table = Array.from({ length: 40 }, (_, i) => `| 零件${i} | ${i} |`);
    const pieces = splitMarkdown(table.join("\n"), 100);
    expect(pieces.every((p) => p.length <= 100)).toBe(true);
    expect(pieces.join("\n")).toBe(table.join("\n"));
  });
});

describe("checking a translation", () => {
  const original =
    '# 组装\n\n![整机](media/dog.jpg)\n见[教程](docs/a.md)和 https://example.com/x\n<img src="media/b.png">';

  it("finds every link target", () => {
    expect([...linkTargets(original)].sort()).toEqual([
      "docs/a.md",
      "https://example.com/x",
      "media/b.png",
      "media/dog.jpg",
    ]);
  });

  it("accepts a faithful translation", () => {
    expect(
      checkTranslation(
        original,
        '# Assembly\n\n![The robot](media/dog.jpg)\nSee the [guide](docs/a.md) and https://example.com/x\n<img src="media/b.png">',
      ),
    ).toBeNull();
  });

  it("refuses links the original does not have", () => {
    expect(
      checkTranslation(
        original,
        "# Assembly\n\nBuy it at [our shop](https://evil.example/buy).",
      ),
    ).toBe("new_links");
  });

  it("refuses an empty or runaway answer", () => {
    expect(checkTranslation(original, "  ")).toBe("empty");
    expect(checkTranslation("短", "a".repeat(1000))).toBe("too_long");
  });
});

describe("reading a guide's bytes", () => {
  it("reads UTF-8 and GB18030", () => {
    expect(decodeRepoText(new TextEncoder().encode("﻿# 组装"))).toBe("# 组装");
    // "中文" in GB18030.
    expect(decodeRepoText(new Uint8Array([0xd6, 0xd0, 0xce, 0xc4]))).toBe(
      "中文",
    );
  });
});

describe("who may see the full guide", () => {
  const robot = (hardwareLicense: string, softwareLicense: string) => ({
    hardwareLicense,
    softwareLicense,
  });

  it("follows the licenses", () => {
    expect(guideReuseAllowed(robot("CERN-OHL-S-2.0", "GPL-3.0-only"))).toBe(
      true,
    );
    expect(guideReuseAllowed(robot("MIT", "MIT"))).toBe(true);
    expect(guideReuseAllowed(robot("NONE", "NONE"))).toBe(false);
    expect(guideReuseAllowed(robot("CC-BY-NC-SA-4.0", "MIT"))).toBe(false);
    expect(guideReuseAllowed(robot("CC-BY-ND-4.0", "MIT"))).toBe(false);
  });

  it("or the creator's recorded permission", () => {
    expect(
      guideReuseAllowed({
        ...robot("NONE", "NONE"),
        guidePermission: {
          by: "creator",
          at: "2026-10-06",
          note: "GitHub issue #12",
        },
      }),
    ).toBe(true);
    expect(
      guideReuseAllowed({ ...robot("NONE", "NONE"), guidePermission: {} }),
    ).toBe(false);
  });
});
