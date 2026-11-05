import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  checkSoftwareSeed,
  parseSoftwareSeed,
  type SeedErrorCode,
  type SoftwareSeedEntry,
} from "@/lib/software/seed";
import { fillableData, seedEntryData } from "@/lib/software/load";

// Phase 10, step 1: seed/software.json holds the 41 entries of
// docs/software/first-import.md, then the 37 new flagship entries of
// docs/AI_ASSISTANT.md §3.8 (2026-10-16), then the weekend wave of ROS 2
// packages, libraries and AI models (2026-10-16), checked offline.

const root = path.resolve(import.meta.dirname, "../../..");
const seed = parseSoftwareSeed(
  readFileSync(path.join(root, "seed/software.json"), "utf8"),
);
const entries: SoftwareSeedEntry[] = seed.ok ? seed.entries : [];
const bySlug = (slug: string) => entries.find((e) => e.slug === slug);
/** The first-import list and the flagships, before the weekend waves. */
const firstWaves = entries.slice(0, 78);
/** The weekend's waves (2026-10-16): the first 321, then 475 more. */
const weekend = entries.slice(78, 874);
const secondWave = entries.slice(399, 874);
/** The third wave (2026-10-22): ROS 2 lists, GitHub search, Hugging Face. */
const thirdWave = entries.slice(874, 1057);
/** The Unitree wave (2026-10-23): five entries of unitreerobotics. */
const unitreeWave = entries.slice(1057, 1062);
// Moonshots batch 2 and AI models batch 1 (the owner's yes, 2026-11-04).
const wowWave = entries.slice(1062, 1087);
// NVIDIA's stack (the owner's yes, 2026-11-05; docs/NVIDIA_STACK.md).
const nvidiaWave = entries.slice(1087);

describe("seed/software.json", () => {
  it("is valid", () => {
    expect(seed.ok ? [] : seed.errors.map((e) => e.message)).toEqual([]);
  });

  it("holds the 41 entries of the first-import list, in its order, then the flagships", () => {
    expect(firstWaves.at(-1)?.slug).toBe("zenoh");
    expect(entries.slice(0, 5).map((e) => e.slug)).toEqual([
      "arduino-ide",
      "ros-2",
      "lerobot",
      "platformio",
      "mujoco",
    ]);
    expect(entries.slice(38, 41).map((e) => e.slug)).toEqual([
      "ros-1",
      "moveit-ros-1",
      "gazebo-classic",
    ]);
    expect(entries.slice(41, 44).map((e) => e.slug)).toEqual([
      "apollo",
      "autoware",
      "openpilot",
    ]);
  });

  it("the flagships: AI models, checked countries, readings of custom terms (2026-10-16)", () => {
    const flagships = entries.slice(41, 78);
    expect(flagships.filter((e) => e.kind === "AI_MODEL")).toHaveLength(11);
    // Every judgement is chosen, never left blank.
    expect(flagships.filter((e) => !e.difficulty)).toEqual([]);
    // A country only with its page; Apollo's organisation states none.
    expect(flagships.filter((e) => e.country && !e.countrySource)).toEqual([]);
    expect(bySlug("apollo")?.country).toBeUndefined();
    // Weights under custom terms carry an editor's reading with its note.
    for (const e of flagships.filter((f) =>
      f.weightsLicense?.startsWith("LicenseRef-"),
    )) {
      expect(e.commercialUseNote, e.slug).toBeTruthy();
    }
    expect(bySlug("isaac-gr00t")).toMatchObject({
      commercialUseOverride: "UNKNOWN",
    });
    expect(bySlug("awsim")).toMatchObject({ commercialUseOverride: "NO" });
    expect(bySlug("carla")?.closedParts?.[0].name).toBe("Unreal Engine 5");
  });

  it("the weekend waves: judgements chosen, no custom reading by a helper", () => {
    expect(entries.slice(78, 399)).toHaveLength(321);
    expect(secondWave).toHaveLength(475);
    expect(
      entries.slice(78, 399).filter((e) => e.kind === "AI_MODEL"),
    ).toHaveLength(42);
    expect(secondWave.filter((e) => e.kind === "AI_MODEL")).toHaveLength(50);
    expect(weekend.filter((e) => !e.difficulty)).toEqual([]);
    expect(weekend.filter((e) => e.country && !e.countrySource)).toEqual([]);
    // Custom weights terms and commercial-use readings wait for the owner:
    // none of them is in the seed yet.
    expect(
      weekend.filter(
        (e) =>
          e.weightsLicense?.startsWith("LicenseRef-") ||
          e.commercialUseOverride,
      ),
    ).toEqual([]);
    // The collection's rule is not repeated on each entry.
    expect(weekend.filter((e) => /weapons/i.test(e.note ?? ""))).toEqual([]);
  });

  it("the third wave (2026-10-22): the same rules, licenses only from files", () => {
    expect(thirdWave).toHaveLength(183);
    expect(thirdWave.filter((e) => e.kind === "AI_MODEL")).toHaveLength(10);
    expect(thirdWave.filter((e) => !e.difficulty)).toEqual([]);
    expect(thirdWave.filter((e) => e.country)).toEqual([]);
    expect(
      thirdWave.filter(
        (e) =>
          e.weightsLicense?.startsWith("LicenseRef-") ||
          e.commercialUseOverride,
      ),
    ).toEqual([]);
    // Every license was read on the day, from a file or a model card.
    expect(
      thirdWave.filter((e) => !e.survey.licenseFrom.includes("2026-10-22")),
    ).toEqual([]);
  });

  it("the wave of 2026-11-04: Moonshots software and AI models, licences read that day", () => {
    expect(wowWave).toHaveLength(25);
    expect(wowWave.filter((e) => e.kind === "AI_MODEL")).toHaveLength(13);
    expect(
      wowWave.filter((e) => !e.survey.licenseFrom.includes("2026-11-04")),
    ).toEqual([]);
    // KungfuBot: listed as normal software, non-commercial (the owner).
    expect(bySlug("kungfubot")?.survey.license).toMatch(/^CC-BY-NC-4\.0/);
  });

  it("NVIDIA's wave of 2026-11-05: never shown as free to use", () => {
    expect(nvidiaWave.map((e) => e.slug)).toEqual([
      "isaac-ros",
      "gr00t-n1-6",
      "gr00t-n1-5",
      "cosmos-predict2-5",
      "cosmos-transfer2-5",
      "cosmos-reason2",
    ]);
    expect(
      nvidiaWave.filter((e) => !e.survey.licenseFrom.includes("2026-11-05")),
    ).toEqual([]);
    // The non-commercial GR00T models say so (the owner, 2026-11-05).
    for (const slug of ["gr00t-n1-6", "gr00t-n1-5"]) {
      expect(bySlug(slug)?.commercialUseOverride, slug).toBe("NO");
    }
    expect(bySlug("isaac-ros")?.note).toMatch(/^Source available/);
  });

  it("the Unitree wave (2026-10-23): open software for closed robots, closed parts said", () => {
    expect(unitreeWave.map((e) => e.slug)).toEqual([
      "unitree-sdk2-python",
      "unitree-rl-lab",
      "unitree-rl-mjlab",
      "unitree-sim-isaaclab",
      "teleimager",
    ]);
    expect(
      unitreeWave.every((e) => e.organisation === "Unitree Robotics"),
    ).toBe(true);
    // What needs a closed program says so (Isaac Sim, the SDK's core).
    expect(bySlug("unitree-rl-lab")?.closedParts?.map((p) => p.name)).toEqual([
      "NVIDIA Isaac Sim",
      "libunitree_sdk2 (prebuilt)",
    ]);
    expect(bySlug("unitree-sim-isaaclab")?.closedParts).toHaveLength(1);
    // Each repository is its own entry, no longer a related link of another.
    expect(bySlug("unitree-sdk2")?.relatedRepos ?? []).toEqual([]);
    expect(bySlug("unitree-rl-gym")?.relatedRepos ?? []).toEqual([]);
  });

  it("MoveIt for ROS 1 and Gazebo Classic are end of life, with their successors (the owner, 2026-10-15)", () => {
    expect(bySlug("moveit-ros-1")).toMatchObject({
      movedTo: "moveit-2",
      discontinued: { date: "2025-05-31" },
    });
    expect(bySlug("gazebo-classic")).toMatchObject({
      movedTo: "gazebo",
      discontinued: { date: "2025-02-03" },
    });
    expect(bySlug("moveit-ros-1")?.note).toMatch(/use MoveIt 2/);
    expect(bySlug("gazebo-classic")?.note).toMatch(/use the new Gazebo/);
  });

  it("ROS 1 is discontinued, with ROS 2 as successor and the owner's note", () => {
    const ros1 = bySlug("ros-1");
    expect(ros1).toMatchObject({
      name: "ROS 1",
      sourceUrl: "https://github.com/ros/ros_comm",
      category: "MIDDLEWARE",
      movedTo: "ros-2",
      discontinued: {
        date: "2025-05-31",
        source:
          "https://discourse.openrobotics.org/t/ros-noetic-end-of-life-may-31-2025/43160",
      },
    });
    expect(ros1?.note).toBe(
      "ROS 1 has reached its end of life. For a new project, use ROS 2. The robots below were made with ROS 1 and still build with it.",
    );
    expect(bySlug("ros-2")?.discontinued).toBeUndefined();
  });

  it("puts the five microcontroller tools in the ninth category", () => {
    expect(
      firstWaves
        .filter((e) => e.category === "MICROCONTROLLERS")
        .map((e) => e.slug),
    ).toEqual([
      "arduino-ide",
      "platformio",
      "arduino-esp32",
      "esp-idf",
      "micropython",
    ]);
  });

  it("maps robot.yaml's frameworks to one entry each", () => {
    const owner = (alias: string) =>
      entries.filter((e) => e.aliases.includes(alias)).map((e) => e.slug);
    expect(owner("arduino")).toEqual(["arduino-ide"]);
    expect(owner("ros2")).toEqual(["ros-2"]);
    expect(owner("ros")).toEqual(["ros-1"]);
    expect(owner("lerobot")).toEqual(["lerobot"]);
    expect(owner("micropython")).toEqual(["micropython"]);
  });

  it("keeps the survey's license and status with their source", () => {
    // Every repository is on GitHub, except model pages on Hugging Face
    // (SmolVLA, LeRobot's checkpoints: their training code is LeRobot's
    // repository, already an entry). Those wait for a person's check.
    for (const entry of entries) {
      if (entry.sourceUrl.startsWith("https://huggingface.co/")) {
        expect(entry.platform, entry.slug).toBe("OTHER");
      } else {
        expect(entry.platform, entry.slug).toBe("GITHUB");
      }
      expect(entry.survey.licenseFrom, entry.slug).toMatch(/\d{4}-\d{2}-\d{2}/);
    }
    expect(
      entries.filter((e) => e.platform !== "GITHUB").map((e) => e.slug),
    ).toEqual([
      "smolvla",
      "lerobot-act-aloha-sim",
      "lerobot-diffusion-pusht",
      "lerobot-vq-bet-pusht",
      "fast-action-tokenizer",
      "vla-jepa-lerobot",
      "openpilot-driving-models",
      "miril-drone",
      // The third wave's models (2026-10-22).
      "molmoact",
      "being-h",
      "reki",
      "navgpt-3",
      "autoware-tensorrt-vad",
      "autoware-diffusion-planner",
      "sensenova-roborsi",
      "glinav",
      "deco-bimanual-dexterous",
      "tbd-vla",
      // NVIDIA's non-commercial GR00T models (2026-11-05).
      "gr00t-n1-6",
      "gr00t-n1-5",
    ]);
    expect(bySlug("crazyflie-firmware")?.survey).toEqual({
      license: "README LGPL-3.0 vs LICENSE.txt GPL-3.0",
      licenseFrom: "survey, 2026-10-07",
      status: "active",
      statusFrom: "survey, 2026-10-07",
    });
    expect(bySlug("esp-idf")?.survey.licenseFrom).toBe(
      "read 2026-10-14 at the default branch",
    );
  });

  it("keeps micro-ROS's Agent beside its setup repository", () => {
    expect(bySlug("micro-ros")).toMatchObject({
      sourceUrl: "https://github.com/micro-ROS/micro_ros_setup",
      relatedRepos: [{ url: "https://github.com/micro-ROS/micro-ROS-Agent" }],
    });
  });

  it("sets a role only where the list states one", () => {
    const firstImport = entries.slice(0, 41);
    expect(
      firstImport.filter((e) => e.role).map((e) => [e.slug, e.role]),
    ).toEqual([
      ["lerobot", "BUILDABLE_HARDWARE"],
      ["donkeycar", "BUILDABLE_HARDWARE"],
      ["f1tenth-system", "BUILDABLE_HARDWARE"],
    ]);
    expect(bySlug("smolvla")).toMatchObject({
      platform: "OTHER",
      sourceUrl: "https://huggingface.co/lerobot/smolvla_base",
    });
  });
});

// A valid entry; tests change one field at a time.
const SURVEY = {
  license: "MIT",
  licenseFrom: "survey, 2026-10-07",
  status: "active",
  statusFrom: "survey, 2026-10-07",
};
const entry = (fields: Record<string, unknown> = {}) => ({
  slug: "test-tool",
  name: "Test Tool",
  sourceUrl: "https://github.com/example/test-tool",
  platform: "GITHUB",
  category: "PERCEPTION",
  type: "LIBRARY",
  survey: SURVEY,
  ...fields,
});
const other = (fields: Record<string, unknown> = {}) =>
  entry({
    slug: "other-tool",
    sourceUrl: "https://github.com/example/other-tool",
    ...fields,
  });

const errorsOf = (value: unknown) => {
  const result = checkSoftwareSeed(value);
  return result.ok ? [] : result.errors.map((e) => [e.code, e.field]);
};

describe("checking a seed", () => {
  it("accepts a valid list, with a successor in it and defaults", () => {
    const result = checkSoftwareSeed([
      entry(),
      other({
        movedTo: "test-tool",
        discontinued: {
          note: "Ended.",
          source: "https://example.org/news",
          date: "2025-05-31",
        },
      }),
    ]);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.entries[0].aliases).toEqual([]);
    expect(result.entries[1]).toMatchObject({ movedTo: "test-tool" });
  });

  it("accepts a new home outside the seed and other platforms", () => {
    expect(
      errorsOf([
        entry({ movedTo: "https://gitlab.com/example/test-tool" }),
        other({
          sourceUrl: "https://gitee.com/example/other-tool",
          platform: "GITEE",
        }),
        entry({
          slug: "third-tool",
          sourceUrl: "https://example.org/third-tool",
          platform: "OTHER",
        }),
      ]),
    ).toEqual([]);
  });

  it("names the entry and field in each message", () => {
    const result = checkSoftwareSeed([entry(), entry({ category: "ROBOTS" })]);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors.map((e) => e.message)).toContain(
      'Entry 2 (test-tool), slug: "test-tool" is already entry 1\'s.',
    );
    expect(result.errors.find((e) => e.code === "bad_value")).toMatchObject({
      entry: 2,
      field: "category",
    });
  });

  it("is not JSON", () => {
    const result = parseSoftwareSeed("[{ slug: ros-2 }]");
    expect(result.ok ? [] : result.errors.map((e) => e.code)).toEqual([
      "not_json",
    ]);
  });

  const cases: Array<[string, unknown, Array<[SeedErrorCode, string | null]>]> =
    [
      ["not a list", { slug: "x" }, [["not_a_list", null]]],
      ["an entry that is not an object", ["ros-2"], [["not_an_object", null]]],
      [
        "an unknown field",
        [entry({ catgory: "PERCEPTION" })],
        [["unknown_field", "catgory"]],
      ],
      [
        "an unknown survey field",
        [entry({ survey: { ...SURVEY, stars: 10 } })],
        [["unknown_field", "survey.stars"]],
      ],
      ["a missing name", [entry({ name: undefined })], [["missing", "name"]]],
      ["an empty name", [entry({ name: "  " })], [["missing", "name"]]],
      [
        "a missing survey",
        [entry({ survey: undefined })],
        [["missing", "survey"]],
      ],
      [
        "a missing survey status",
        [entry({ survey: { ...SURVEY, status: undefined } })],
        [["missing", "survey.status"]],
      ],
      [
        "a name that is not text",
        [entry({ name: 3 })],
        [["wrong_type", "name"]],
      ],
      [
        "aliases that are not a list",
        [entry({ aliases: "lerobot" })],
        [["wrong_type", "aliases"]],
      ],
      [
        "a slug with capitals",
        [entry({ slug: "ROS-2" })],
        [["bad_slug", "slug"]],
      ],
      [
        "a slug with a double hyphen",
        [entry({ slug: "ros--2" })],
        [["bad_slug", "slug"]],
      ],
      [
        "a duplicate slug",
        [entry(), entry({ sourceUrl: "https://github.com/example/elsewhere" })],
        [["duplicate_slug", "slug"]],
      ],
      [
        "an unknown category",
        [entry({ category: "Perception" })],
        [["bad_value", "category"]],
      ],
      ["an unknown type", [entry({ type: "APP" })], [["bad_value", "type"]]],
      ["an unknown role", [entry({ role: "KIT" })], [["bad_value", "role"]]],
      [
        "an unknown platform",
        [entry({ platform: "BITBUCKET" })],
        [["bad_value", "platform"]],
      ],
      [
        "an http repository",
        [entry({ sourceUrl: "http://github.com/example/test-tool" })],
        [["bad_url", "sourceUrl"]],
      ],
      [
        "a repository address ending in .git",
        [entry({ sourceUrl: "https://github.com/example/test-tool.git" })],
        [["bad_url", "sourceUrl"]],
      ],
      [
        "an organisation page, not a repository",
        [entry({ sourceUrl: "https://github.com/example" })],
        [["bad_url", "sourceUrl"]],
      ],
      [
        "a related repository that is not https",
        [entry({ relatedRepos: [{ url: "ftp://example.org/x", note: "x" }] })],
        [["bad_url", "relatedRepos[0].url"]],
      ],
      [
        "a discontinued source that is not https",
        [
          entry({
            discontinued: {
              note: "Ended.",
              source: "http://example.org/news",
              date: "2025-05-31",
            },
          }),
        ],
        [["bad_url", "discontinued.source"]],
      ],
      [
        "a new home that is not https",
        [entry({ movedTo: "http://example.org/new-home" })],
        [["bad_url", "movedTo"]],
      ],
      [
        "a platform that is not the repository's",
        [entry({ platform: "GITEE" })],
        [["platform_mismatch", "platform"]],
      ],
      [
        "a repository listed twice",
        [entry(), other({ sourceUrl: "https://github.com/Example/Test-Tool" })],
        [["duplicate_url", "sourceUrl"]],
      ],
      [
        "a related repository that is another entry's",
        [
          entry(),
          other({
            relatedRepos: [
              { url: "https://github.com/example/test-tool", note: "x" },
            ],
          }),
        ],
        [["duplicate_url", "relatedRepos[0].url"]],
      ],
      [
        "an empty alias",
        [entry({ aliases: [""] })],
        [["bad_alias", "aliases[0]"]],
      ],
      [
        "an alias with surrounding spaces",
        [entry({ aliases: [" lerobot"] })],
        [["bad_alias", "aliases[0]"]],
      ],
      [
        "an alias that is not text",
        [entry({ aliases: [42] })],
        [["bad_alias", "aliases[0]"]],
      ],
      [
        "an alias of two entries (case ignored)",
        [entry({ aliases: ["lerobot"] }), other({ aliases: ["LeRobot"] })],
        [["duplicate_alias", "aliases[0]"]],
      ],
      [
        "an alias listed twice in one entry",
        [entry({ aliases: ["mujoco", "mujoco"] })],
        [["duplicate_alias", "aliases[1]"]],
      ],
      [
        "a survey source without its date",
        [entry({ survey: { ...SURVEY, licenseFrom: "survey" } })],
        [["bad_date", "survey.licenseFrom"]],
      ],
      [
        "a discontinued date that is not a day",
        [
          entry({
            discontinued: {
              note: "Ended.",
              source: "https://example.org/news",
              date: "2025-02-30",
            },
          }),
        ],
        [["bad_date", "discontinued.date"]],
      ],
      [
        "a successor that is not in the seed",
        [entry({ movedTo: "ros-3" })],
        [["unknown_successor", "movedTo"]],
      ],
      [
        "an entry that succeeds itself",
        [entry({ movedTo: "test-tool" })],
        [["unknown_successor", "movedTo"]],
      ],
    ];

  it.each(cases)("refuses %s", (_name, value, expected) => {
    expect(errorsOf(value)).toEqual(expected);
  });

  it("lists every error, not only the first", () => {
    expect(
      errorsOf([entry({ slug: "Bad Slug", type: "APP", survey: undefined })]),
    ).toEqual([
      ["bad_slug", "slug"],
      ["bad_value", "type"],
      ["missing", "survey"],
    ]);
  });
});

describe("the flagship wave's fields (2026-10-16)", () => {
  const model = (fields: Record<string, unknown> = {}) =>
    entry({
      slug: "test-model",
      sourceUrl: "https://github.com/example/test-model",
      category: "HUMANOIDS_LEARNING",
      type: "AI_MODEL",
      ...fields,
    });

  it("accepts the kind, difficulty, maker, a checked country and a model's weights license", () => {
    const result = checkSoftwareSeed([
      model({
        difficulty: "ADVANCED",
        organisation: "Example Lab",
        country: "FR",
        countrySource: "https://github.com/example",
        weightsLicense: "LicenseRef-Gemma-Terms-of-Use",
        weightsSource: "https://huggingface.co/example/test-model",
      }),
      entry({ kind: "SOFTWARE", difficulty: "REFERENCE_STACK" }),
    ]);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.entries[0]).toMatchObject({
      difficulty: "ADVANCED",
      country: "FR",
      weightsLicense: "LicenseRef-Gemma-Terms-of-Use",
    });
    // The kind comes from the type when not given.
    expect(seedEntryData(result.entries[0]).kind).toBe("AI_MODEL");
    expect(seedEntryData(result.entries[1]).kind).toBe("SOFTWARE");
  });

  const cases: Array<[string, unknown[], Array<[SeedErrorCode, string]>]> = [
    ["an unknown kind", [entry({ kind: "ROBOT" })], [["bad_value", "kind"]]],
    [
      "an unknown difficulty",
      [entry({ difficulty: "EASY" })],
      [["bad_value", "difficulty"]],
    ],
    [
      "a country written as a name",
      [entry({ country: "France", countrySource: "https://example.org" })],
      [["bad_value", "country"]],
    ],
    [
      "a country without the page it was checked on",
      [entry({ country: "FR" })],
      [["missing", "countrySource"]],
    ],
    [
      "a page without a country",
      [entry({ countrySource: "https://example.org" })],
      [["missing", "country"]],
    ],
    [
      "a weights license without its source",
      [model({ weightsLicense: "Apache-2.0" })],
      [["missing", "weightsSource"]],
    ],
    [
      "a weights license on software that is not an AI model",
      [
        entry({
          weightsLicense: "Apache-2.0",
          weightsSource: "https://example.org/card",
        }),
      ],
      [["bad_value", "weightsLicense"]],
    ],
  ];

  it.each(cases)("refuses %s", (_name, value, expected) => {
    expect(errorsOf(value)).toEqual(expected);
  });

  it("accepts closed parts, an assets license and an editor's reading with its note", () => {
    const result = checkSoftwareSeed([
      entry({
        assetsLicense: "LicenseRef-AWSIM-Assets",
        closedParts: [{ name: "Unreal Engine 5", note: "Epic Games' terms" }],
        commercialUseOverride: "NO",
        commercialUseNote: "The assets are non-commercial.",
      }),
    ]);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(seedEntryData(result.entries[0])).toMatchObject({
      assetsLicense: "LicenseRef-AWSIM-Assets",
      closedParts: [{ name: "Unreal Engine 5", note: "Epic Games' terms" }],
      commercialUseOverride: "NO",
      commercialUseNote: "The assets are non-commercial.",
    });
  });

  it.each([
    [
      "an override without its note",
      [entry({ commercialUseOverride: "YES" })],
      [["missing", "commercialUseNote"]],
    ],
    [
      "a note without an override",
      [entry({ commercialUseNote: "Because." })],
      [["missing", "commercialUseOverride"]],
    ],
    [
      "an unknown commercial use",
      [entry({ commercialUseOverride: "MAYBE", commercialUseNote: "x" })],
      [["bad_value", "commercialUseOverride"]],
    ],
    [
      "a closed part without a note",
      [entry({ closedParts: [{ name: "Isaac Gym" }] })],
      [["missing", "closedParts[0].note"]],
    ],
    [
      "an empty list of closed parts",
      [entry({ closedParts: [] })],
      [["wrong_type", "closedParts"]],
    ],
  ] as Array<[string, unknown[], Array<[SeedErrorCode, string]>]>)(
    "refuses %s",
    (_name, value, expected) => {
      expect(errorsOf(value)).toEqual(expected);
    },
  );

  it("fills only empty fields, and a pair only when both halves are empty", () => {
    const parsed = checkSoftwareSeed([
      model({
        difficulty: "ADVANCED",
        organisation: "Example Lab",
        country: "FR",
        countrySource: "https://github.com/example",
        weightsLicense: "Apache-2.0",
        weightsSource: "https://huggingface.co/example/test-model",
      }),
    ]);
    if (!parsed.ok) throw new Error("the seed should be valid");
    const empty = {
      difficulty: null,
      organisation: null,
      country: null,
      countrySource: null,
      weightsLicense: null,
      weightsSource: null,
      assetsLicense: null,
      closedParts: null,
      commercialUseOverride: null,
      commercialUseNote: null,
    };
    expect(Object.keys(fillableData(parsed.entries[0], empty))).toEqual([
      "difficulty",
      "organisation",
      "country",
      "countrySource",
      "weightsLicense",
      "weightsSource",
    ]);
    expect(
      fillableData(parsed.entries[0], {
        ...empty,
        difficulty: "BEGINNER",
        country: "DE",
        weightsSource: "https://example.org/edited",
      }),
    ).toEqual({ organisation: "Example Lab" });
  });
});
