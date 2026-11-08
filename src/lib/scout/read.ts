import type { PrismaClient } from "@/generated/prisma/client";
import type { GitHubReader } from "@/lib/github/types";
import type { Analysis } from "@/lib/import/analyse";
import { parseRepoInput } from "@/lib/import/url";
import { readerHandler } from "@/worker/handlers";
import type { Runner } from "@/worker/runner";
import { SandboxError } from "@/worker/sandbox";
import { foundText, licenseLine, type ScoutFound, scoutFound } from "./found";

// Reading what each new candidate holds (docs/SCOUT_PLAN.md): the import's
// reader, in the worker's sandboxed child as every import is read (files
// are data, never run), at the default branch's commit. The result goes on
// the candidate: its licence line (with "Non-commercial" when a licence
// file says so) and its notes. No AI, no import started.

export interface ReadDeps {
  db: PrismaClient;
  reader: GitHubReader;
  run: Runner;
}

const NOTES_MAX = 2000;

export type ReadOutcome =
  | { url: string; ok: true; found: ScoutFound }
  | { url: string; ok: false; reason: string };

/** Reads each candidate in turn (the child holds one repository at a time). */
export async function readCandidates(
  deps: ReadDeps,
  urls: string[],
): Promise<ReadOutcome[]> {
  const outcomes: ReadOutcome[] = [];
  for (const url of urls) {
    const outcome = await readOne(deps, url);
    outcomes.push(outcome);
    const candidate = await deps.db.candidate.findUnique({ where: { url } });
    if (!candidate) continue;
    const text = outcome.ok
      ? foundText(outcome.found)
      : `Could not be read: ${outcome.reason}`;
    await deps.db.candidate.update({
      where: { url },
      data: {
        notes: [candidate.notes, text]
          .filter(Boolean)
          .join(" ")
          .slice(0, NOTES_MAX),
        ...(outcome.ok && { license: licenseLine(outcome.found) }),
      },
    });
  }
  return outcomes;
}

async function readOne(deps: ReadDeps, url: string): Promise<ReadOutcome> {
  const ref = parseRepoInput(url);
  if (!ref) return { url, ok: false, reason: "not a GitHub repository link" };
  try {
    const { analysis } = await deps.run<{ analysis: Analysis }>(
      "import.analyse",
      { ref: { ...ref, ref: null } },
      readerHandler(deps.reader),
    );
    return { url, ok: true, found: scoutFound(analysis) };
  } catch (e) {
    if (e instanceof SandboxError)
      return { url, ok: false, reason: `the reader stopped (${e.code})` };
    const message = e instanceof Error ? e.message : String(e);
    return { url, ok: false, reason: message.slice(0, 200) };
  }
}
