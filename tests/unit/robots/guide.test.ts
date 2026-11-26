import { describe, expect, it } from "vitest";
import {
  checkTranslation,
  decodeRepoText,
  guideFiles,
  guideLanguage,
  linkTargets,
  mainGuide,
  protectMarkdown,
  restoreMarkdown,
  splitMarkdown,
} from "@/lib/robots/guide";
import {
  guideHidden,
  guideReuseAllowed,
  guideShown,
  guideTranslatedFrom,
} from "@/lib/robots/guide-rights";

/** A robot that is the whole repository, as every robot before 1.1. */
const wholeRepo = (tree: Array<[string, number]>) => guideFiles(tree, null);

describe("the guide's files", () => {
  it("takes the README GitHub shows, an English one beside it, and guide documents", () => {
    expect(
      wholeRepo([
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

  it("leaves out other projects kept in the repository", () => {
    // Seen in the Phase 7 trial: a bundled build system and a library.
    expect(
      wholeRepo([
        ["README.md", 900],
        ["modules/firmware/orangepi-build/LICENSE", 100],
        ["modules/firmware/orangepi-build/README_CN.md", 900],
        ["modules/firmware/orangepi-build/docs/install.md", 900],
        ["code/Linux/yaml-cpp/LICENSE", 100],
        ["code/Linux/yaml-cpp/docs/Tutorial.md", 900],
        // One of the robot's own modules, with its own license.
        ["modules/deploy/LICENSE", 100],
        ["modules/deploy/README.md", 900],
        ["hardware/assembly/README.md", 900],
        ["tools/build/README.md", 900],
      ]).docs,
    ).toEqual([
      "hardware/assembly/README.md",
      "modules/deploy/README.md",
      "tools/build/README.md",
    ]);
  });

  it("adds the READMEs of the robot's parts, in English when there is one", () => {
    expect(
      wholeRepo([
        ["README.md", 900],
        ["docs/wiring.md", 900],
        ["firmware/README.md", 900],
        ["firmware/README_CN.md", 900],
        ["ros/README_zh.md", 900],
        ["ros/README_en.md", 900],
        ["ros/pkg/src/deep/README.md", 900],
      ]).docs,
    ).toEqual(["docs/wiring.md", "firmware/README.md", "ros/README_en.md"]);
  });

  it("finds an English README by its prefix and guides at the root", () => {
    // ElectronBot ships enREADME.md; LeKiwi keeps Assembly.md at the root.
    expect(
      wholeRepo([
        ["README.md", 900],
        ["enREADME.md", 800],
        ["Assembly.md", 700],
        ["3DPrinting.md", 600],
        ["README_cn.md", 600],
        ["CONTRIBUTING.md", 600],
      ]),
    ).toEqual({
      readme: "README.md",
      englishReadme: "enREADME.md",
      docs: ["3DPrinting.md", "Assembly.md"],
    });
  });

  it("works without a README", () => {
    expect(wholeRepo([["src/main.c", 10]])).toEqual({
      readme: null,
      englishReadme: null,
      docs: [],
    });
    expect(wholeRepo([["readme.zh-CN.md", 10]]).readme).toBe("readme.zh-CN.md");
  });
});

// Several robots in one repository (track A, 1.1): a robot in a folder
// has its folder's guide. Its stored files are its folder's, the root
// README and what its own file names outside its folder (scopeTree).
describe("the guide's files for a robot in a folder", () => {
  const FOLDER = "hardware/arm_rs/";

  it("takes its folder's README before the repository's, and its folder's documents", () => {
    expect(
      guideFiles(
        [
          ["README.md", 900],
          ["hardware/arm_rs/README.md", 700],
          ["hardware/arm_rs/README_EN.md", 600],
          ["hardware/arm_rs/docs/assembly.md", 400],
          ["hardware/arm_rs/firmware/README.md", 300],
          ["hardware/arm_rs/notes.md", 300],
          // Named by the robot's own file, outside its folder.
          ["docs/wiring.md", 300],
        ],
        FOLDER,
      ),
    ).toEqual({
      readme: "hardware/arm_rs/README.md",
      englishReadme: "hardware/arm_rs/README_EN.md",
      docs: [
        "hardware/arm_rs/docs/assembly.md",
        "hardware/arm_rs/firmware/README.md",
        "docs/wiring.md",
      ],
    });
  });

  it("takes the repository's README when its folder has none", () => {
    expect(
      guideFiles(
        [
          ["README.md", 900],
          ["README_EN.md", 800],
          ["hardware/arm_rs/BOM.md", 300],
          ["hardware/arm_rs/assembly.md", 300],
        ],
        FOLDER,
      ),
    ).toEqual({
      readme: "README.md",
      englishReadme: "README_EN.md",
      docs: ["hardware/arm_rs/assembly.md"],
    });
  });

  it("names its main document: its folder's, else the root's", () => {
    const documents = [
      { path: "README.md" },
      { path: "hardware/arm_rs/README.md" },
      { path: "hardware/arm_rs/docs/assembly.md" },
    ];
    expect(mainGuide(documents, FOLDER)?.path).toBe(
      "hardware/arm_rs/README.md",
    );
    expect(mainGuide(documents, null)?.path).toBe("README.md");
    expect(mainGuide(documents.slice(0, 1), FOLDER)?.path).toBe("README.md");
    expect(mainGuide([{ path: "docs/a.md" }], null)).toBeUndefined();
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

  it("gives every heading its own section, however short", () => {
    const text = "Intro.\n\n## 2.2 电路设计\n\n文字。\n### 2.3\n\n更多。";
    expect(splitMarkdown(text, 5000)).toEqual([
      "Intro.\n",
      "## 2.2 电路设计\n\n文字。",
      "### 2.3\n\n更多。",
    ]);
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

  it("ends a web address where Chinese punctuation starts", () => {
    expect([
      ...linkTargets(
        "打开 http://192.168.4.1，并设置。见 http://localhost:3000）",
      ),
    ]).toEqual(["http://192.168.4.1", "http://localhost:3000"]);
    expect(
      checkTranslation(
        "打开 http://192.168.4.1，并设置。",
        "Open http://192.168.4.1, then set it up.",
      ),
    ).toBeNull();
  });

  it("leaves out code, which Markdown never links", () => {
    expect(
      linkTargets(
        "运行 `curl https://a.example/x`\n\n```\nwget https://b.example\n```\n",
      ).size,
    ).toBe(0);
  });

  it("reads unquoted attributes, www addresses and encoded paths", () => {
    expect(
      [
        ...linkTargets(
          "<img src=img/a.png width=500> www.example.com [指南](docs/%E6%8C%87%E5%8D%97.md)",
        ),
      ].sort(),
    ).toEqual(["docs/指南.md", "img/a.png", "www.example.com"]);
  });

  it("keeps a host written in other characters whole", () => {
    const original = "访问 http://网关IP:8000/v1 即可";
    expect([...linkTargets(original)]).toEqual(["http://网关IP:8000/v1"]);
    expect(checkTranslation(original, "Visit http://gatewayIP:8000/v1")).toBe(
      "new_links",
    );
  });
});

describe("keeping code and addresses away from the model", () => {
  const text =
    '见[教程](docs/a.md)和 https://example.com/x，<img src="media/b.png">\n[ref]: https://example.com/r\n运行 `make`\n\n```sh\nmake all\n```\n';

  it("puts placeholders in their place", () => {
    const { text: masked, parts } = protectMarkdown(text);
    expect(masked).toBe(
      "见[教程](⟦0⟧)和 ⟦1⟧，⟦2⟧\n[ref]: ⟦3⟧\n运行 ⟦4⟧\n\n⟦5⟧\n",
    );
    expect(parts).toEqual([
      "docs/a.md",
      "https://example.com/x",
      '<img src="media/b.png">',
      "https://example.com/r",
      "`make`",
      "```sh\nmake all\n```",
    ]);
    expect(restoreMarkdown(masked, parts)).toBe(text);
  });

  it("protects a <…> link target once", () => {
    const { text: masked, parts } = protectMarkdown(
      "[站点](<https://example.com/a>)",
    );
    expect(masked).toBe("[站点](⟦0⟧)");
    expect(restoreMarkdown("[Site](⟦0⟧)", parts)).toBe(
      "[Site](<https://example.com/a>)",
    );
  });

  it("makes one placeholder of parts side by side", () => {
    const { text: masked, parts } = protectMarkdown(
      '<a name="top"></a><img src="a.png">介绍',
    );
    expect(masked).toBe("⟦0⟧介绍");
    expect(parts).toEqual(['<a name="top"></a><img src="a.png">']);
  });

  it("refuses a missing, repeated or unknown placeholder", () => {
    expect(restoreMarkdown("x ⟦0⟧", ["a"])).toBe("x a");
    expect(restoreMarkdown("x", ["a"])).toBeNull();
    expect(restoreMarkdown("⟦0⟧ ⟦0⟧", ["a"])).toBeNull();
    expect(restoreMarkdown("⟦0⟧ ⟦1⟧", ["a"])).toBeNull();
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

  it("shows licensed guides, unless the creator opted out (2026-10-10)", () => {
    expect(guideShown({ ...robot("MIT", "MIT"), guideOptOut: false })).toBe(
      true,
    );
    expect(guideShown(robot("CC-BY-NC-SA-4.0", "GPL-3.0-only"))).toBe(true);
    expect(guideHidden({ ...robot("MIT", "MIT"), guideOptOut: true })).toBe(
      "opt_out",
    );
  });

  it("shows only facts for a guide without a license (2026-10-11)", () => {
    expect(guideHidden(robot("NONE", "NONE"))).toBe("no_license");
    expect(guideHidden(robot("CERN-OHL-S-2.0", "NONE"))).toBe("no_license");
    // The documentation's own license decides when there is one.
    expect(
      guideShown({
        ...robot("NONE", "NONE"),
        documentationLicense: "CC-BY-4.0",
      }),
    ).toBe(true);
    expect(
      guideHidden({ ...robot("MIT", "MIT"), documentationLicense: "NONE" }),
    ).toBe("no_license");
    // The creator's permission brings the guide back.
    expect(
      guideShown({
        ...robot("NONE", "NONE"),
        guidePermission: { by: "alice", at: "2026-10-11", note: "issue #3" },
      }),
    ).toBe(true);
  });

  it("follows the documentation's own license when there is one", () => {
    expect(
      guideReuseAllowed({
        ...robot("NONE", "NONE"),
        documentationLicense: "CC-BY-SA-4.0",
      }),
    ).toBe(true);
    expect(
      guideReuseAllowed({
        ...robot("MIT", "MIT"),
        documentationLicense: "CC-BY-NC-4.0",
      }),
    ).toBe(false);
  });

  it("lets anyone reuse it when the licenses allow", () => {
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

// The "Guides in …" collections (2026-10-15): the language of the guide the
// robot page shows machine-translated into English.
describe("the language a shown guide was translated from", () => {
  const robot = (extra: Record<string, unknown> = {}) => ({
    hardwareLicense: "MIT",
    softwareLicense: "MIT",
    sourceRef: "abc123",
    folder: null as string | null,
    about: {
      documents: [
        { path: "README.md", language: "ja" },
        { path: "docs/assembly.md", language: "ja" },
      ],
    },
    translations: [
      { path: "README.md", commitSha: "abc123", fromLanguage: "ja" },
    ],
    ...extra,
  });

  it("is the original's language when the translation is shown", () => {
    expect(guideTranslatedFrom(robot())).toBe("ja");
  });

  it("is null when the guide is not shown: no license, or opted out", () => {
    expect(
      guideTranslatedFrom(
        robot({ hardwareLicense: "NONE", softwareLicense: "NONE" }),
      ),
    ).toBeNull();
    expect(guideTranslatedFrom(robot({ guideOptOut: true }))).toBeNull();
  });

  it("is null for a guide in English, or one not translated for the pinned commit", () => {
    // An English README beside the original: the page shows that one.
    expect(
      guideTranslatedFrom(
        robot({
          about: {
            documents: [
              { path: "README_EN.md", language: null },
              { path: "README.md", language: "ja" },
            ],
          },
        }),
      ),
    ).toBeNull();
    expect(
      guideTranslatedFrom(
        robot({
          translations: [
            { path: "README.md", commitSha: "old", fromLanguage: "ja" },
          ],
        }),
      ),
    ).toBeNull();
    expect(guideTranslatedFrom(robot({ translations: [] }))).toBeNull();
    // Only another file of the guide was translated.
    expect(
      guideTranslatedFrom(
        robot({
          translations: [
            {
              path: "docs/assembly.md",
              commitSha: "abc123",
              fromLanguage: "ja",
            },
          ],
        }),
      ),
    ).toBeNull();
    expect(guideTranslatedFrom(robot({ about: null }))).toBeNull();
  });
});
