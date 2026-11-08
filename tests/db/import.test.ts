import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { fixtureReader } from "@/lib/github/fixtures";
import { cardInputOf, fileChoices } from "@/lib/import/card";
import { importKindFor } from "@/lib/import/rights";
import {
  type Actor,
  approveSuggestion,
  claimRobot,
  loadJob,
  publishAsOwner,
  rejectSuggestion,
  removeRobot,
  saveCard,
  startEdit,
  startImport,
  submitSuggestion,
} from "@/lib/import/service";
import type { WorkerDeps } from "@/lib/import/jobs";
import { claimNext, enqueue, recoverStale } from "@/lib/jobs/queue";
import { fakeProvider } from "@/lib/llm/fake";
import { createPrismaClient } from "@/lib/prisma-client";
import { publicRobots } from "@/lib/robots/visibility";
import { drainQueue, recover } from "@/worker/loop";
import type { Runner } from "@/worker/runner";
import { SandboxError } from "@/worker/sandbox";
import { childRunner } from "@/worker/runner";
import { TEST_DATABASE_URL } from "./setup";

// The GitHub import end to end, against fake repositories
// (tests/fixtures/github) and a fake LLM (tests/fixtures/llm). The web side
// queues jobs; drainQueue runs them as the worker does, with the real
// sandboxed child processes.

const db = createPrismaClient(TEST_DATABASE_URL);
const reader = fixtureReader();
const deps: WorkerDeps = { db, reader, llm: fakeProvider(), run: childRunner };

/** The worker's turn: run every queued job. */
const work = () => drainQueue(deps);
/** A child that always runs out of time. */
const tooSlow: Runner = async () => {
  throw new SandboxError("timeout", "took longer than 300 s");
};

/** Start an import and let the worker read the repository. */
async function imported(who: keyof typeof people, input: string) {
  const result = await startImport(deps, actor(who), input);
  expect(result).toMatchObject({ ok: true });
  const jobId = (result as { jobId: string }).jobId;
  expect((await loadJob(db, actor(who), jobId))!.status).toBe("PENDING");
  await work();
  return (await loadJob(db, actor(who), jobId))!;
}

const people = {
  alice: { id: "test-alice", githubId: "1001", login: "alice" },
  bob: { id: "test-bob", githubId: "1002", login: "bob" },
  carol: { id: "test-carol", githubId: "1003", login: "carol" },
  admin: { id: "test-admin", githubId: "9999", login: "admin" },
};
const actor = (p: keyof typeof people, admin = false): Actor => ({
  id: people[p].id,
  githubId: people[p].githubId,
  admin,
});
const SLUGS = ["fixture-arm", "readme-arm", "org-rover"];

async function clean() {
  await db.robot.deleteMany({ where: { slug: { in: SLUGS } } });
  await db.user.deleteMany({
    where: { id: { in: Object.values(people).map((p) => p.id) } },
  });
}

beforeAll(async () => {
  await clean();
  await db.processingJob.deleteMany({});
  for (const p of Object.values(people)) {
    await db.user.create({
      data: {
        id: p.id,
        name: p.login,
        email: `${p.login}@example.com`,
        githubId: p.githubId,
        login: p.login,
      },
    });
  }
});
afterAll(async () => {
  await clean();
  await db.$disconnect();
});

describe("import rights", () => {
  it("owners by GitHub ID, public members of the owning organisation, everyone else suggests", async () => {
    const user = { login: "alice", id: 1001, type: "User" as const };
    const org = { login: "robot-org", id: 2001, type: "Organization" as const };
    expect(await importKindFor(reader, user, { githubId: "1001" })).toBe(
      "OWNER",
    );
    expect(await importKindFor(reader, user, { githubId: "1002" })).toBe(
      "SUGGESTION",
    );
    expect(await importKindFor(reader, org, { githubId: "1003" })).toBe(
      "OWNER",
    );
    expect(await importKindFor(reader, org, { githubId: "1002" })).toBe(
      "SUGGESTION",
    );
    expect(await importKindFor(reader, user, { githubId: null })).toBe(
      "SUGGESTION",
    );
  });
});

// Item 15 (the forum, 2026-11-04): a folder detection did not offer is
// chosen on the card; the repository is read again with it, at the same
// commit, and the card is kept. Before the tests that publish this
// repository; carol suggests it, so nothing here is published.
describe("choosing files detection missed", () => {
  it("reads the repository again with the folder chosen and keeps the card", async () => {
    const job = await imported("carol", "alice/arm-with-yaml");
    expect(job.status).toBe("ANALYSED");
    // The URDF's meshes are not offered as print parts by detection, but
    // the folder is listed among the others.
    const choice = fileChoices(job.analysis).parts_3d.find(
      (c) => c.value === "urdf/meshes/",
    );
    expect(choice?.other).toBe(true);

    const input = { ...cardInputOf(job.draft), parts_3d: "urdf/meshes/" };
    expect(await saveCard(db, actor("carol"), job.id, input)).toEqual({
      ok: true,
      reread: true,
    });
    expect((await loadJob(db, actor("carol"), job.id))!.status).toBe("PENDING");
    await work();

    const after = (await loadJob(db, actor("carol"), job.id))!;
    expect(after.status).toBe("ANALYSED");
    expect(after.commitSha).toBe(job.commitSha);
    expect(after.draft.name).toBe(job.draft.name);
    expect(after.draft.summary).toBe(job.draft.summary);
    expect(after.draft.files?.parts_3d).toBe("urdf/meshes/");
    expect(after.analysis.chosen).toMatchObject({ parts: "urdf/meshes" });
    expect(after.analysis.found.partsFolders[0]).toMatchObject({
      path: "urdf/meshes",
    });
    // Saved again as it is: nothing more to read.
    expect(
      await saveCard(db, actor("carol"), job.id, cardInputOf(after.draft)),
    ).toEqual({ ok: true });
  });
});

describe("the owner imports a repository with a robot.yaml", () => {
  let jobId = "";

  it("analyses it and fills the card from robot.yaml, without AI", async () => {
    const job = await imported(
      "alice",
      "https://github.com/alice/arm-with-yaml",
    );
    jobId = job.id;
    expect(job).toMatchObject({ status: "ANALYSED", kind: "OWNER" });
    expect(job.commitSha).toBe("a".repeat(40));
    expect(job.notes.from).toBe("robot.yaml");
    expect(job.aiFields).toEqual([]);
    expect(job.llmUsage).toBeNull();
    expect(job.draft).toMatchObject({
      name: "Fixture Arm",
      license: { hardware: "MIT", software: "MIT" },
    });
    expect(job.analysis.urdfs[0]).toMatchObject({
      path: "urdf/arm.urdf",
      meshes: 2,
      missing: 0,
    });
    expect(job.analysis.bom).toMatchObject({ path: "bom.csv", lines: 2 });
    // Nobody else can open it.
    expect(await loadJob(db, actor("bob"), jobId)).toBeNull();
  });

  it("publishes it, owned by the creator, with its parts list and 3D preview", async () => {
    expect(await publishAsOwner(deps, actor("bob"), jobId, true)).toMatchObject(
      { ok: false, error: "not_found" },
    );
    // A child stopped by its time limit: back to the review, with the reason.
    expect(await publishAsOwner(deps, actor("alice"), jobId, false)).toEqual({
      ok: true,
    });
    await drainQueue({ ...deps, run: tooSlow });
    const stopped = (await loadJob(db, actor("alice"), jobId))!;
    expect(stopped.status).toBe("ANALYSED");
    expect(stopped.notes.problems).toEqual([
      "Checking the files and converting the 3D model took too long.",
    ]);
    expect(
      await db.robot.findUnique({ where: { slug: "fixture-arm" } }),
    ).toBeNull();

    expect(await publishAsOwner(deps, actor("alice"), jobId, false)).toEqual({
      ok: true,
    });
    // Queued for the worker: a second click does nothing.
    expect((await loadJob(db, actor("alice"), jobId))!.status).toBe(
      "PUBLISHING",
    );
    expect(
      await publishAsOwner(deps, actor("alice"), jobId, false),
    ).toMatchObject({ ok: false, error: "locked" });
    await work();
    const published = (await loadJob(db, actor("alice"), jobId))!;
    expect(published.status).toBe("PUBLISHED");
    expect(published.robot?.slug).toBe("fixture-arm");
    const robot = await db.robot.findUniqueOrThrow({
      where: { slug: "fixture-arm" },
      include: { bomItems: true, buildSteps: true, model: true },
    });
    expect(robot).toMatchObject({
      status: "PUBLISHED",
      ownerId: people.alice.id,
      addedVia: "OWNER",
      suggestedById: null,
      sourceRef: "a".repeat(40),
      hardwareLicense: "MIT",
      commercialUse: "YES",
      partLinks: { base_link: 1 },
      licenseSources: {
        hardware: { from: "file", path: "LICENSE" },
        software: { from: "file", path: "LICENSE" },
      },
    });
    expect(robot.bomItems).toHaveLength(2);
    expect(robot.buildSteps.map((s) => s.title)).toEqual([
      "Print the parts",
      "Assemble",
    ]);
    expect(robot.model?.kind).toBe("URDF");
    expect(robot.model?.previewGlb).not.toBeNull();
    // A script, and a file without an extension marked executable; the mesh
    // git marks executable is not counted (docs/SECURITY.md §1.1).
    expect(robot.executables).toEqual({
      count: 2,
      byKind: { marked: 1, script: 1 },
      paths: ["tools/flash.sh", "scripts/run"],
    });
    // The buildability score, measured at publish (Phase 9).
    expect(robot.readmeFacts).toMatchObject({
      commitSha: "a".repeat(40),
      readme: { path: "README.md" },
    });
    expect(robot.buildabilityScore).toBeGreaterThan(0);
    expect(robot.buildability).toMatchObject({
      total: robot.buildabilityScore,
      commitSha: "a".repeat(40),
    });
    // A published job is final.
    expect(
      await publishAsOwner(deps, actor("alice"), jobId, true),
    ).toMatchObject({ ok: false, error: "locked" });
  });

  it("refuses to import the same repository twice", async () => {
    expect(
      await startImport(deps, actor("bob"), "alice/arm-with-yaml"),
    ).toMatchObject({
      ok: false,
      error: "already_on_robotheca",
      robot: { slug: "fixture-arm" },
    });
  });
});

describe("the owner imports a repository with only a README", () => {
  it("pre-fills the card with the LLM, drops numbers the README does not state, asks to check", async () => {
    const job = await imported("alice", "alice/arm-readme");
    const jobId = job.id;
    expect(job.notes).toMatchObject({
      from: "llm",
      dropped: ["build_time_hours", "specs.weight_kg"],
    });
    expect(job.llmUsage).toMatchObject({ provider: "fake" });
    expect(job.draft).toMatchObject({
      name: "Readme Arm",
      print_time_hours: 9,
      estimated_cost: { amount: 120, currency: "EUR" },
      specs: { reach_mm: 250 },
      license: { hardware: "Apache-2.0", software: "Apache-2.0" },
      files: { parts_3d: "stl/", bom: "README.md", images: ["media/arm.jpg"] },
    });
    expect(job.draft.build_time_hours).toBeUndefined();
    expect(job.aiFields).toContain("name");

    // Unchanged AI fields need the confirmation; a changed field is the user's.
    const input = { ...cardInputOf(job.draft), name: "Readme Desk Arm" };
    expect(await saveCard(db, actor("alice"), jobId, input)).toEqual({
      ok: true,
    });
    const saved = (await loadJob(db, actor("alice"), jobId))!;
    expect(saved.aiFields).not.toContain("name");
    expect(saved.aiFields).toContain("summary");
    expect(await publishAsOwner(deps, actor("alice"), jobId, false)).toEqual({
      ok: false,
      error: "confirm_ai",
    });
    expect(await publishAsOwner(deps, actor("alice"), jobId, true)).toEqual({
      ok: true,
    });
    SLUGS.push("readme-desk-arm");
    await work();
    expect((await loadJob(db, actor("alice"), jobId))!.robot?.slug).toBe(
      "readme-desk-arm",
    );
    const robot = await db.robot.findUniqueOrThrow({
      where: { slug: "readme-desk-arm" },
      include: { bomItems: true, model: true },
    });
    expect(robot.bomItems.map((b) => b.name)).toEqual(["Servo", "Board"]);
    expect(robot.model?.kind).toBe("PARTS");
  });

  it("refuses a repository that does not exist", async () => {
    const job = await imported("alice", "alice/no-such-repo");
    expect(job.status).toBe("FAILED");
    expect(job.failure).toEqual({ error: "not_found" });
  });
});

describe("a suggestion from someone else", () => {
  let jobId = "";

  it("takes licenses from the license files only, then goes to review", async () => {
    const job = await imported("bob", "robot-org/rover");
    jobId = job.id;
    expect(job.kind).toBe("SUGGESTION");
    expect(job.draft.license).toEqual({
      hardware: "CERN-OHL-S-2.0",
      software: "MIT",
    });

    // A suggester cannot change the licenses, nor publish.
    const input = {
      ...cardInputOf(job.draft),
      name: "Org Rover",
      summary: "A four-wheel rover from an organisation.",
      category: "rover",
      difficulty: "intermediate",
      hardware_license: "CC0-1.0",
    };
    expect(await saveCard(db, actor("bob"), jobId, input)).toEqual({
      ok: true,
    });
    expect((await loadJob(db, actor("bob"), jobId))!.draft.license).toEqual({
      hardware: "CERN-OHL-S-2.0",
      software: "MIT",
    });
    expect(await publishAsOwner(deps, actor("bob"), jobId, true)).toMatchObject(
      { error: "not_allowed" },
    );
    expect(await submitSuggestion(db, actor("bob"), jobId, true)).toEqual({
      ok: true,
    });
    expect((await imported("alice", "robot-org/rover")).failure).toEqual({
      error: "already_suggested",
    });
  });

  it("only an admin publishes it, as suggested by its author", async () => {
    expect(await approveSuggestion(deps, actor("bob"), jobId)).toMatchObject({
      error: "not_allowed",
    });
    expect(await approveSuggestion(deps, actor("admin", true), jobId)).toEqual({
      ok: true,
    });
    await work();
    expect(
      await db.importJob.findUniqueOrThrow({ where: { id: jobId } }),
    ).toMatchObject({
      status: "PUBLISHED",
      reviewedById: people.admin.id,
    });
    const robot = await db.robot.findUniqueOrThrow({
      where: { slug: "org-rover" },
    });
    expect(robot).toMatchObject({
      addedVia: "SUGGESTION",
      suggestedById: people.bob.id,
      ownerId: null,
      hardwareLicense: "CERN-OHL-S-2.0",
      licenseSources: { hardware: { from: "file", path: "hardware/LICENSE" } },
    });
  });

  it("the creator can claim, edit and remove it; others cannot", async () => {
    expect(await claimRobot(deps, actor("bob"), "org-rover")).toEqual({
      ok: false,
      error: "not_creator",
    });
    expect(await removeRobot(deps, actor("bob"), "org-rover")).toEqual({
      ok: false,
      error: "not_creator",
    });
    expect(await claimRobot(deps, actor("carol"), "org-rover")).toEqual({
      ok: true,
    });
    expect(
      (await db.robot.findUniqueOrThrow({ where: { slug: "org-rover" } }))
        .ownerId,
    ).toBe(people.carol.id);
    const edit = await startEdit(deps, actor("carol"), "org-rover");
    expect(edit).toMatchObject({ ok: true });
    await work();
    const job = (await loadJob(
      db,
      actor("carol"),
      (edit as { jobId: string }).jobId,
    ))!;
    expect(job).toMatchObject({ status: "ANALYSED", kind: "OWNER" });
    expect(job.draft.name).toBe("Org Rover");
    expect(job.robot?.slug).toBe("org-rover");
    expect(await removeRobot(deps, actor("carol"), "org-rover")).toEqual({
      ok: true,
    });
    expect(
      await db.robot.findUnique({ where: { slug: "org-rover" } }),
    ).toBeNull();
  });

  it("cannot be submitted when the license is unclear; an admin can reject", async () => {
    const job = await imported("bob", "dave/no-license");
    const id = job.id;
    await saveCard(db, actor("bob"), id, {
      ...cardInputOf(job.draft),
      name: "Unlicensed Walker",
      summary: "Test data with no license.",
      category: "other",
      difficulty: "beginner",
    });
    expect(await submitSuggestion(db, actor("bob"), id, true)).toEqual({
      ok: false,
      error: "license_unclear",
    });
    expect(
      await rejectSuggestion(db, actor("admin", true), id, "x"),
    ).toMatchObject({ error: "locked" });
  });

  it("private repositories are refused", async () => {
    expect((await imported("bob", "dave/secret")).failure).toEqual({
      error: "private",
    });
  });
});

describe("local tests with a stand-in owner (IMPORT_ANY_OWNER)", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("publish local-only robots, hidden in production, and they stay local-only", async () => {
    // Outside test mode for the whole test, whatever the environment says:
    // local-only robots are a development feature that test mode hides
    // (the cloud sessions keep ROBOTHECA_TEST_MODE on, 2026-11-08).
    const outsideTestMode = () => {
      vi.unstubAllEnvs();
      vi.stubEnv("ROBOTHECA_TEST_MODE", "");
    };
    outsideTestMode();
    // Bob does not own robot-org/rover: with IMPORT_ANY_OWNER he "does".
    vi.stubEnv("IMPORT_ANY_OWNER", "1");
    let job;
    try {
      job = await imported("bob", "robot-org/rover");
    } finally {
      outsideTestMode();
    }
    expect(job).toMatchObject({ kind: "OWNER", localOnly: true });
    await saveCard(db, actor("bob"), job.id, {
      ...cardInputOf(job.draft),
      name: "Org Rover",
      summary: "A four-wheel rover from an organisation.",
      category: "rover",
      difficulty: "intermediate",
    });
    expect(await publishAsOwner(deps, actor("bob"), job.id, true)).toEqual({
      ok: true,
    });
    await work();
    const where = publicRobots({ slug: "org-rover" });
    expect(await db.robot.findFirst({ where })).toMatchObject({
      localOnly: true,
    });
    vi.stubEnv("NODE_ENV", "production");
    try {
      expect(
        await db.robot.findFirst({
          where: publicRobots({ slug: "org-rover" }),
        }),
      ).toBeNull();
    } finally {
      outsideTestMode();
    }
    // A later publish by the real creator does not clear it.
    const edit = await startEdit(deps, actor("carol"), "org-rover");
    await work();
    const editJob = (await loadJob(
      db,
      actor("carol"),
      (edit as { jobId: string }).jobId,
    ))!;
    expect(editJob.localOnly).toBe(false);
    expect(
      await publishAsOwner(deps, actor("carol"), editJob.id, true),
    ).toEqual({
      ok: true,
    });
    await work();
    expect(
      await db.robot.findUniqueOrThrow({ where: { slug: "org-rover" } }),
    ).toMatchObject({ ownerId: people.carol.id, localOnly: true });
  });
});

describe("the worker", () => {
  it("reports a repository whose reading takes too long", async () => {
    const result = await startImport(deps, actor("bob"), "dave/no-license");
    const id = (result as { jobId: string }).jobId;
    await drainQueue({ ...deps, run: tooSlow });
    expect((await loadJob(db, actor("bob"), id))!).toMatchObject({
      status: "FAILED",
      failure: { error: "worker_timeout" },
    });
  });

  it("gives each job to one worker only, oldest first", async () => {
    await db.processingJob.deleteMany({});
    const a = await enqueue(db, "import.analyse", { importJobId: "none-a" });
    const b = await enqueue(db, "import.analyse", { importJobId: "none-b" });
    const claims = await Promise.all([
      claimNext(db),
      claimNext(db),
      claimNext(db),
    ]);
    expect(claims.filter((c) => c === null)).toHaveLength(1);
    expect(
      claims
        .map((c) => c?.id)
        .filter(Boolean)
        .sort(),
    ).toEqual([a.id, b.id].sort());
    expect(claims.find((c) => c?.id === a.id)).toMatchObject({
      kind: "import.analyse",
      input: { importJobId: "none-a" },
      attempts: 1,
    });
    await db.processingJob.deleteMany({});
  });

  it("queues a lost job again once, then gives up and tells the person waiting", async () => {
    const job = await db.importJob.create({
      data: {
        userId: people.alice.id,
        repoUrl: "https://github.com/alice/lost",
        repoOwner: "alice",
        repoName: "lost",
        status: "PENDING",
      },
    });
    const queued = await enqueue(db, "import.analyse", { importJobId: job.id });
    const lose = async () => {
      expect((await claimNext(db))?.id).toBe(queued.id);
      await db.processingJob.update({
        where: { id: queued.id },
        data: { startedAt: new Date(Date.now() - 60 * 60 * 1000) },
      });
    };
    await lose();
    expect(await recoverStale(db)).toEqual([]);
    expect(
      (await db.processingJob.findUniqueOrThrow({ where: { id: queued.id } }))
        .status,
    ).toBe("QUEUED");
    await lose();
    await recover(deps);
    expect(
      await db.processingJob.findUniqueOrThrow({ where: { id: queued.id } }),
    ).toMatchObject({ status: "FAILED", attempts: 2 });
    expect((await loadJob(db, actor("alice"), job.id))!).toMatchObject({
      status: "FAILED",
      failure: { error: "worker_failed" },
    });
  });
});
