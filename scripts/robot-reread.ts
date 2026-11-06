// Usage: npm run robots:reread -- <slug> [--ref <full commit id>] [--publish]
// A robot Robotheca published, read again at a newer commit
// (src/lib/import/reread.ts; the owner, 2026-11-06: Asimov 1 at its
// 4 November commit). Without --publish, a dry run: the worker reads the
// repository and the script says what changed and what the batch's checks
// decide; nothing is published (the import waits on /admin/suggestions).
// With --publish, Robotheca publishes the update when every check passes;
// otherwise it waits for a person, with the reasons.
//
// The worker must be running (`npm run worker` here; on the server, run it
// inside the worker's container: `docker compose exec worker npm run
// robots:reread -- …`).

import "dotenv/config";
import type { Prisma } from "../src/generated/prisma/client";
import type { Analysis } from "../src/lib/import/analyse";
import type { Draft } from "../src/lib/import/draft";

const POLL_MS = 3000;

async function workerAnswers(url: string): Promise<boolean> {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(3000) });
    const body = (await response.json()) as { ok?: boolean };
    return response.ok && body.ok === true;
  } catch {
    return false;
  }
}

async function main(): Promise<number> {
  const args = process.argv.slice(2);
  const slug = args.find(
    (a, i) => !a.startsWith("--") && args[i - 1] !== "--ref",
  );
  const refAt = args.indexOf("--ref");
  const ref = refAt >= 0 ? args[refAt + 1] : undefined;
  const publish = args.includes("--publish");
  if (!slug || (ref !== undefined && !/^[0-9a-f]{40}$/.test(ref))) {
    console.error(
      "Usage: npm run robots:reread -- <slug> [--ref <full commit id>] [--publish]",
    );
    return 1;
  }
  const port = Number(process.env.WORKER_PORT) || 3199;
  const health = `http://127.0.0.1:${port}/health`;
  if (!(await workerAnswers(health))) {
    console.error(`No worker answers at ${health}. Nothing was queued.`);
    return 1;
  }

  const { prisma } = await import("../src/lib/prisma-client");
  const { githubReader } = await import("../src/lib/github");
  const { rereadCard, startReread } = await import("../src/lib/import/reread");
  const { decideJob, publishAsRobotheca, waitForImports } =
    await import("../src/lib/import/batch");
  const deps = { db: prisma, reader: githubReader(), llm: null };
  try {
    const before = await prisma.robot.findFirst({
      where: { slug },
      select: { sourceRef: true, hardwareLicense: true, softwareLicense: true },
    });
    const started = await startReread(deps, slug, ref);
    if (!started.ok) {
      console.error(`Not read again: ${started.error}.`);
      return 1;
    }
    const { jobId } = started;
    const wait = (stage: "reading" | "publishing") =>
      waitForImports(prisma, [jobId], stage, {
        timeoutMs: 15 * 60_000,
        pollMs: POLL_MS,
        alive: () => workerAnswers(health),
        log: (line) => console.log(line),
      });
    const read = await wait("reading");
    if (!read.done) {
      console.error(read.message);
      return 1;
    }
    const read1 = await prisma.importJob.findUniqueOrThrow({
      where: { id: jobId },
    });
    // The card: the page's words, the new reading's files and licenses.
    const card =
      read1.status === "ANALYSED" && read1.detectedFiles
        ? rereadCard(
            (read1.prefill ?? {}) as Draft,
            read1.detectedFiles as unknown as Analysis,
          )
        : null;
    const job = card
      ? await prisma.importJob.update({
          where: { id: jobId },
          data: { prefill: card as unknown as Prisma.InputJsonValue },
        })
      : read1;
    if (card) console.log(`files now: ${JSON.stringify(card.files)}`);
    // An update keeps its card and rests at "read" (ANALYSED), where a
    // batch import would be "sent" (SUBMITTED): every other check applies
    // as for a batch.
    const decision = decideJob({
      ...job,
      status: job.status === "ANALYSED" ? "SUBMITTED" : job.status,
    });
    console.log(
      `${slug}: ${before?.sourceRef.slice(0, 7)} -> ${job.commitSha?.slice(0, 7) ?? "?"}; ` +
        `licenses before ${before?.hardwareLicense} / ${before?.softwareLicense}; ` +
        `the checks: ${decision.outcome}${decision.reasons.length ? ` (${decision.reasons.join("; ")})` : ""}.`,
    );
    if (!publish || decision.outcome !== "publish") {
      console.log(
        publish
          ? "Not published: it waits for a person on /admin/suggestions."
          : "Dry run: nothing published (the import waits on /admin/suggestions).",
      );
      return 0;
    }
    const problems = await publishAsRobotheca(deps, job);
    if (problems.length > 0) {
      console.log(`Not published: ${problems.join("; ")}`);
      return 1;
    }
    const done = await wait("publishing");
    if (!done.done) {
      console.error(done.message);
      return 1;
    }
    const after = await prisma.robot.findFirst({
      where: { slug },
      select: { sourceRef: true, hardwareLicense: true, softwareLicense: true },
    });
    const final = await prisma.importJob.findUnique({
      where: { id: jobId },
      select: { status: true, errors: true },
    });
    console.log(
      `${final?.status}: ${slug} at ${after?.sourceRef.slice(0, 7)}, licenses ${after?.hardwareLicense} / ${after?.softwareLicense}.`,
    );
    return final?.status === "PUBLISHED" ? 0 : 1;
  } finally {
    await prisma.$disconnect();
  }
}

main().then(
  (code) => process.exit(code),
  (e) => {
    console.error(e);
    process.exit(1);
  },
);
