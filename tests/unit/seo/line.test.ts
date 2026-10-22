import { describe, expect, it } from "vitest";
import type { LlmProvider } from "@/lib/llm";
import {
  checkSearchMeta,
  SEARCH_CHECK_SYSTEM,
  readSearchMeta,
  searchMetaProblem,
  summaryHash,
  writeSearchMeta,
} from "@/lib/seo/line";

// The short words of a search result, written once from Robotheca's own
// summary (the owner, 2026-10-22): refused when they add a number, a
// license, a link or a marketing word, or break the length rules.

const source = {
  name: "Mockway Robot",
  summary:
    "An open-source 6-DOF collaborative robotic arm system with mechanical structure, electronics, and software.",
};

describe("searchMetaProblem: the sample's mistakes (2026-10-22)", () => {
  const robstride = {
    name: "robstride_ros2",
    summary:
      "A ros2_control hardware component that drives RobStride actuators over CAN using RobStride's private protocol.",
  };

  it("refuses names in lower case, but not ordinary words", () => {
    expect(
      searchMetaProblem(
        {
          kind: "actuator driver",
          line: "Lets a robot drive robstride actuators over can.",
        },
        robstride,
      ),
    ).toBe("names written in lower case (RobStride, CAN)");
    expect(
      searchMetaProblem(
        {
          kind: "ROS 2 actuator driver",
          line: "Drives RobStride actuators over CAN.",
        },
        robstride,
      ),
    ).toBeNull();
    // "A" starts the summary: "a" in the answer is not a name.
    expect(
      searchMetaProblem(
        { kind: "actuator driver", line: "Drives a RobStride actuator." },
        robstride,
      ),
    ).toBeNull();
  });

  it("lets a title in capitals be written in lower case", () => {
    expect(
      searchMetaProblem(
        {
          kind: "world-action model stack",
          line: "Lets researchers compose and train world-action models.",
        },
        {
          name: "OpenWAM",
          summary:
            "OpenWAM is an open, modular research stack for developing World-Action Models.",
        },
      ),
    ).toBeNull();
  });

  it("refuses a number in words the summary does not state", () => {
    expect(
      searchMetaProblem(
        {
          kind: "actuator driver",
          line: "Drives RobStride actuators in three modes.",
        },
        robstride,
      ),
    ).toBe("a number the summary does not state (three)");
  });

  it("refuses a quality word the summary does not use (toppra's 'safely')", () => {
    const toppra = {
      name: "toppra",
      summary:
        "A Python library that computes time-optimal path parameterizations for robots under kinematic and dynamic constraints. It turns a geometric path into the fastest feasible trajectory.",
    };
    expect(
      searchMetaProblem(
        {
          kind: "motion planning library",
          line: "Turns a robot's path into the fastest trajectory it can follow safely.",
        },
        toppra,
      ),
    ).toBe("a quality word the summary does not use (safe)");
    expect(
      searchMetaProblem(
        {
          kind: "motion planning library",
          line: "Turns a robot's path into the fastest trajectory it can follow.",
        },
        toppra,
      ),
    ).toBeNull();
    // "mini" in the summary allows "small".
    expect(
      searchMetaProblem(
        {
          kind: "quadruped robot",
          line: "A small walking robot with an OLED face.",
        },
        {
          name: "Sesame Robot",
          summary: "An ESP32-based mini quadruped robot with an OLED face.",
        },
      ),
    ).toBeNull();
  });

  it("names the refused word, and keeps acronyms in capitals", () => {
    expect(
      searchMetaProblem(
        { kind: "robot arm", line: "A full open-source printed arm." },
        robstride,
      ),
    ).toBe("a license, price or marketing word (open-source)");
    expect(
      searchMetaProblem(
        { kind: "ros 2 hardware driver", line: "Drives RobStride actuators." },
        robstride,
      ),
    ).toBe("an acronym in lower case (ros)");
  });

  it("refuses doubled punctuation", () => {
    expect(
      searchMetaProblem(
        { kind: "lidar driver", line: "Connects lidar sensors to robots.." },
        robstride,
      ),
    ).toBe("doubled punctuation");
  });
});

describe("searchMetaProblem", () => {
  it("accepts plain words with only the summary's numbers", () => {
    expect(
      searchMetaProblem(
        {
          kind: "6-axis robot arm",
          line: "A collaborative robot arm with its mechanics, electronics and code.",
        },
        source,
      ),
    ).toBeNull();
  });

  it("refuses a number the summary does not state", () => {
    expect(
      searchMetaProblem(
        { kind: "robot arm", line: "A 7-axis arm that lifts 2 kg." },
        source,
      ),
    ).toMatch(/number the summary does not state \(7, 2\)/);
  });

  it("refuses licenses, prices, marketing words and links", () => {
    for (const line of [
      "An open-source robot arm.",
      "A cheap robot arm for makers.",
      "The best collaborative robot arm.",
      "A robot arm, see example.com.",
    ]) {
      expect(
        searchMetaProblem({ kind: "robot arm kit", line }, source),
      ).not.toBeNull();
    }
  });

  it("refuses the wrong shape: one word, too long, two sentences, the name", () => {
    expect(searchMetaProblem({ kind: "robot", line: "An arm." }, source)).toBe(
      "kind is not 2 to 5 words",
    );
    expect(
      searchMetaProblem(
        { kind: "robot arm", line: `${"An arm ".repeat(12)}.` },
        source,
      ),
    ).toBe("line is not 1 to 80 characters");
    expect(
      searchMetaProblem(
        { kind: "robot arm", line: "An arm. It moves." },
        source,
      ),
    ).toBe("line is more than one sentence");
    expect(
      searchMetaProblem(
        { kind: "robot arm", line: "The Mockway Robot arm." },
        source,
      ),
    ).toBe("repeats the name");
    expect(
      searchMetaProblem(
        { kind: "robot arm", line: "An arm without an end" },
        source,
      ),
    ).toBe("line does not end with a full stop");
  });
});

function provider(answer: unknown): LlmProvider {
  return {
    name: "stub",
    async extract(request) {
      expect(request.system).toContain("The summary is the only source");
      expect(request.user).toContain(source.summary);
      return {
        json: answer,
        usage: {
          provider: "stub",
          model: "stub-1",
          inputTokens: 300,
          outputTokens: 30,
        },
      };
    },
    async complete() {
      throw new Error("not used");
    },
  };
}

describe("writeSearchMeta", () => {
  const entry = { ...source, type: "robot" as const };

  it("stores the answer with the summary it was written from", async () => {
    const result = await writeSearchMeta(
      provider({
        kind: " 6-DOF   robot arm ",
        line: "A collaborative robot arm with its mechanics, electronics and code.",
      }),
      entry,
      "2026-10-22",
    );
    expect(result).toMatchObject({
      ok: true,
      meta: {
        kind: "6-DOF robot arm",
        summaryHash: summaryHash(source.summary),
        model: "stub-1",
        at: "2026-10-22",
      },
    });
  });

  it("says why an answer is refused, with its cost", async () => {
    const result = await writeSearchMeta(
      provider({ kind: "robot arm", line: "A 7-axis arm." }),
      entry,
      "2026-10-22",
    );
    expect(result.ok).toBe(false);
    expect(result).toMatchObject({
      answer: { kind: "robot arm", line: "A 7-axis arm." },
      usage: { inputTokens: 300 },
    });
    const odd = await writeSearchMeta(
      provider({ kind: 3 }),
      entry,
      "2026-10-22",
    );
    expect(odd).toMatchObject({ ok: false, problem: "not the expected JSON" });
  });
});

describe("readSearchMeta", () => {
  const stored = {
    kind: "6-DOF robot arm",
    line: "A collaborative robot arm.",
    summaryHash: summaryHash(source.summary),
    model: "stub-1",
    at: "2026-10-22",
  };

  it("is used only while the summary is the one it was written from", () => {
    expect(readSearchMeta(stored, source.summary)).toEqual(stored);
    expect(readSearchMeta(stored, `${source.summary} Updated.`)).toBeNull();
    expect(readSearchMeta(stored, null)).toBeNull();
    expect(readSearchMeta({ kind: 1 }, source.summary)).toBeNull();
    expect(readSearchMeta(null, source.summary)).toBeNull();
  });
});

describe("checkSearchMeta: the second check (the owner, 2026-10-22)", () => {
  const judge = (verdict: unknown, seen: string[] = []): LlmProvider => ({
    name: "stub",
    async extract(request) {
      seen.push(request.user);
      expect(request.schemaName).toBe("search_check");
      return {
        json: verdict,
        usage: {
          provider: "stub",
          model: "stub-1",
          inputTokens: 200,
          outputTokens: 10,
        },
      };
    },
    async complete() {
      throw new Error("not used");
    },
  });
  const underwater = {
    name: "105 underwater robot (sea version)",
    summary:
      "An underwater robot made by team 105, sea version: its control programs and the circuit boards of the main board and the power compartment.",
  };
  const answer = {
    kind: "underwater robot",
    line: "An underwater robot whose control programs and boards are shared.",
  };

  it("passes the summary and the answer, and accepts a supported answer", async () => {
    const seen: string[] = [];
    const result = await checkSearchMeta(
      judge({ supported: true, unsupported: "" }, seen),
      underwater,
      answer,
    );
    expect(result.problem).toBeNull();
    expect(result.usage.inputTokens).toBe(200);
    expect(seen[0]).toContain(underwater.summary);
    expect(seen[0]).toContain(`line: ${answer.line}`);
  });

  it("refuses with the words that add a claim (the sample's 'shared')", async () => {
    expect(
      (
        await checkSearchMeta(
          judge({ supported: false, unsupported: "shared" }),
          underwater,
          answer,
        )
      ).problem,
    ).toBe("a claim the summary does not make (shared)");
    expect(
      (await checkSearchMeta(judge({ supported: "yes" }), underwater, answer))
        .problem,
    ).toBe("a claim the summary does not make (unclear)");
  });
});

describe("searchMetaProblem: the fixes after the first full run (2026-10-22)", () => {
  it("takes a number in words for its figure: 'six' restates '6-DOF', 'two' restates 'dual'", () => {
    expect(
      searchMetaProblem(
        { kind: "robot arm", line: "A robot arm with six joints." },
        {
          name: "CE2T arm",
          summary: "A 6-DOF robotic arm with printed parts.",
        },
      ),
    ).toBeNull();
    expect(
      searchMetaProblem(
        { kind: "bimanual robot", line: "Two arms on a mobile base." },
        { name: "AlohaMini", summary: "A dual-arm mobile robot." },
      ),
    ).toBeNull();
    expect(
      searchMetaProblem(
        { kind: "robot arm", line: "A robot arm with seven joints." },
        {
          name: "CE2T arm",
          summary: "A 6-DOF robotic arm with printed parts.",
        },
      ),
    ).toBe("a number the summary does not state (seven)");
  });

  it("accepts 'lidar' in lower case", () => {
    expect(
      searchMetaProblem(
        { kind: "lidar driver", line: "Reads lidar scans into ROS 2." },
        {
          name: "hesai_lidar_sdk",
          summary: "An SDK for Hesai LiDAR sensors with ROS 2 support.",
        },
      ),
    ).toBeNull();
  });

  it("lets a plain name the summary uses appear, never a proper name", () => {
    expect(
      searchMetaProblem(
        {
          kind: "multirotor drone",
          line: "A quadcopter built from printed parts.",
        },
        {
          name: "Quadcopter",
          summary: "A 3D-printed quadcopter with an F4 flight controller.",
        },
      ),
    ).toBeNull();
    expect(
      searchMetaProblem(
        {
          kind: "balancing robot",
          line: "A ball balancing robot on three wheels.",
        },
        {
          name: "Ball Balancing Robot",
          summary: "A ball-balancing robot with three omni wheels.",
        },
      ),
    ).toBeNull();
    expect(
      searchMetaProblem(
        { kind: "robot arm", line: "The Mockway Robot arm." },
        {
          name: "Mockway Robot",
          summary: "An open-source 6-DOF collaborative robotic arm.",
        },
      ),
    ).toBe("repeats the name");
  });

  it("refuses the words the prompt now names: low-cost, affordable", () => {
    for (const line of ["A low-cost robot arm.", "An affordable robot arm."]) {
      expect(
        searchMetaProblem(
          { kind: "robot arm", line },
          { name: "X", summary: "A low-cost, affordable robot arm." },
        ),
      ).toMatch(/^a license, price or marketing word/);
    }
  });
});

describe("the second check's instructions (the owner, 2026-10-22)", () => {
  it("say a number must describe the same thing as in the summary (Yertle)", () => {
    expect(SEARCH_CHECK_SYSTEM).toContain(
      "A number must describe the same thing as in the summary",
    );
    expect(SEARCH_CHECK_SYSTEM).toContain(
      '"4 limbs of 3 degrees of freedom each" does not support "a three-degrees-of-freedom robot"',
    );
  });
});
