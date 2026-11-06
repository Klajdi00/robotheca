import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createPrismaClient } from "@/lib/prisma-client";
import { BOT_USER_AGENT } from "@/lib/bot";
import { dueHubEntries, readHubFigures } from "@/lib/software/hub-job";
import { TEST_DATABASE_URL } from "./setup";

// The hourly run of AI models' figures on Hugging Face (layouts step 3):
// published models only, a day apart, one request each as RobothecaBot, and
// it stops at a 429 or when the window is nearly used. Hugging Face is a
// fake here: no request leaves the computer.

const db = createPrismaClient(TEST_DATABASE_URL);
const NOW = new Date("2026-11-06T12:00:00Z");
const SLUGS = ["hub-a", "hub-b", "hub-c", "hub-draft", "hub-dataset"];

const clean = () => db.software.deleteMany({ where: { slug: { in: SLUGS } } });

async function entry(
  slug: string,
  weightsSource: string,
  status: "PUBLISHED" | "DRAFT" = "PUBLISHED",
) {
  return db.software.create({
    data: {
      slug,
      status,
      name: slug,
      kind: "AI_MODEL",
      category: "HUMANOIDS_LEARNING",
      type: "AI_MODEL",
      sourceUrl: `https://github.com/hub-org/${slug}`,
      platform: "GITHUB",
      weightsSource,
    },
  });
}

const answer = (body: unknown, status = 200, left = 400) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { RateLimit: `"api";r=${left};t=120` },
  });

beforeEach(async () => {
  await clean();
  await entry("hub-a", "https://huggingface.co/hub-org/model-a");
  await entry("hub-b", "https://huggingface.co/hub-org/model-b");
  await entry("hub-c", "https://huggingface.co/hub-org/model-c");
  await entry("hub-draft", "https://huggingface.co/hub-org/draft", "DRAFT");
  await entry("hub-dataset", "https://huggingface.co/datasets/hub-org/set");
});
afterAll(async () => {
  await clean();
  await db.$disconnect();
});

const ours = <T extends { slug: string }>(rows: T[]) =>
  rows.filter((r) => SLUGS.includes(r.slug)).map((r) => r.slug);

describe("AI models' figures on Hugging Face", () => {
  it("reads published models only, each once a day, as RobothecaBot", async () => {
    expect(ours(await dueHubEntries(db, NOW, 5000))).not.toContain("hub-draft");
    const asked: string[] = [];
    const run = await readHubFigures(db, {
      now: () => NOW,
      limit: 5000,
      sleep: async () => {},
      fetch: async (url, init) => {
        const u = String(url);
        expect(new Headers(init?.headers).get("User-Agent")).toBe(
          BOT_USER_AGENT,
        );
        if (!u.includes("/hub-org/")) return answer({ downloads: 1, likes: 1 });
        asked.push(u.split("/api/models/")[1].split("?")[0]);
        if (u.includes("model-b")) return answer({ error: "not found" }, 404);
        return answer({
          downloads: 1200,
          likes: 34,
          gated: false,
          safetensors: { total: 7_000_000 },
        });
      },
    });
    expect(asked.sort()).toEqual([
      "hub-org/model-a",
      "hub-org/model-b",
      "hub-org/model-c",
    ]);
    expect(run.stopped).toBeNull();
    const a = await db.software.findUniqueOrThrow({ where: { slug: "hub-a" } });
    expect(a.hubFigures).toEqual({
      repo: "hub-org/model-a",
      downloads: 1200,
      likes: 34,
      parameters: 7_000_000,
      gated: false,
    });
    expect(a.hubReadAt).toEqual(NOW);
    // Gone from Hugging Face: no figures, and not asked again today.
    const b = await db.software.findUniqueOrThrow({ where: { slug: "hub-b" } });
    expect(b.hubFigures).toEqual({
      repo: "hub-org/model-b",
      missing: "HTTP 404",
    });
    // A dataset is not a model: never asked, set aside for a day.
    const set = await db.software.findUniqueOrThrow({
      where: { slug: "hub-dataset" },
    });
    expect(set.hubFigures).toEqual({ repo: null, missing: "not_a_model" });
    expect(ours(await dueHubEntries(db, NOW, 5000))).toEqual([]);
    // A day later they are due again.
    const tomorrow = new Date(NOW.getTime() + 24 * 60 * 60 * 1000);
    expect(ours(await dueHubEntries(db, tomorrow, 5000)).sort()).toEqual([
      "hub-a",
      "hub-b",
      "hub-c",
      "hub-dataset",
    ]);
  });

  it("stops at the first 429, and when little is left in the window", async () => {
    let calls = 0;
    const limited = await readHubFigures(db, {
      now: () => NOW,
      limit: 5000,
      sleep: async () => {},
      fetch: async (url) => {
        if (!String(url).includes("/hub-org/"))
          return answer({ downloads: 1, likes: 1 });
        calls++;
        return calls === 1
          ? answer({ downloads: 5, likes: 1 })
          : new Response("Too Many Requests", { status: 429 });
      },
    });
    expect(limited.stopped).toBe("rate_limited");
    expect(calls).toBe(2);
    // The model it could not read keeps no figures and is still due, with
    // those after it; the one it read is not.
    const due = ours(await dueHubEntries(db, NOW, 5000));
    expect(due).toEqual(["hub-b", "hub-c", "hub-dataset"]);
    expect(
      (await db.software.findUniqueOrThrow({ where: { slug: "hub-b" } }))
        .hubFigures,
    ).toBeNull();

    let more = 0;
    const low = await readHubFigures(db, {
      now: () => NOW,
      limit: 5000,
      sleep: async () => {},
      fetch: async (url) => {
        if (String(url).includes("/hub-org/")) more++;
        return answer({ downloads: 5, likes: 1 }, 200, 10);
      },
    });
    expect(low.stopped).toBe("limit_low");
    expect(more).toBeLessThanOrEqual(1);
  });

  it("waits between requests", async () => {
    const waits: number[] = [];
    await readHubFigures(db, {
      now: () => NOW,
      limit: 5000,
      spacingMs: 3000,
      sleep: async (ms) => {
        waits.push(ms);
      },
      fetch: async () => answer({ downloads: 5, likes: 1 }),
    });
    expect(waits.length).toBeGreaterThan(0);
    expect(new Set(waits)).toEqual(new Set([3000]));
  });
});
