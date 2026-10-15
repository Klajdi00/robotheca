import { afterEach, describe, expect, it, vi } from "vitest";
import { BOT_USER_AGENT } from "@/lib/bot";
import { octokitReader } from "@/lib/github/octokit";

// The /bot page and the letters to platforms say every request identifies
// itself as RobothecaBot (until 2026-10-15 the reader sent
// "robotheca-import"): the API and the file servers both get it.

const SHA = "0123456789abcdef0123456789abcdef01234567";

describe("RobothecaBot's user agent", () => {
  afterEach(() => vi.unstubAllGlobals());

  const capture = () => {
    const agents: string[] = [];
    vi.stubGlobal(
      "fetch",
      async (input: RequestInfo | URL, init?: RequestInit) => {
        const headers = new Headers(
          input instanceof Request ? input.headers : init?.headers,
        );
        agents.push(headers.get("user-agent") ?? "");
        return new Response("{}", {
          status: 404,
          headers: { "content-type": "application/json" },
        });
      },
    );
    return agents;
  };

  it("points to the /bot page", () => {
    expect(BOT_USER_AGENT).toBe(
      "RobothecaBot/1.0 (+https://robotheca.org/bot)",
    );
  });

  it("is sent to GitHub's file servers", async () => {
    const agents = capture();
    await expect(
      octokitReader("").file("o", "r", SHA, "README.md", 1000),
    ).rejects.toMatchObject({ code: "not_found" });
    expect(agents).toEqual([BOT_USER_AGENT]);
  });

  it("is sent to GitHub's API", async () => {
    const agents = capture();
    await expect(octokitReader("").repo("o", "r")).rejects.toBeTruthy();
    expect(agents.length).toBeGreaterThan(0);
    for (const agent of agents)
      expect(agent.startsWith(BOT_USER_AGENT)).toBe(true);
  });
});
