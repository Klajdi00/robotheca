import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import { GitHubError } from "@/lib/github/types";
import { classifyTree } from "@/lib/import/classify";
import { identifyLicenseText } from "@/lib/import/licenses";
import { readmeClaims, readmeConflicts } from "@/lib/import/readme-claims";
import {
  codeLicenseFrom,
  isRootFile,
  type LicenseFileFact,
  softwareCommercialUse,
} from "./facts";
import type { SoftwareSource } from "./source";

// The weekly check of one catalogue entry (Phase 10, steps 2 and 3; the job
// `software.check`): the repository's facts (archived, default branch,
// stars), the newest commit and the latest release, and, when the newest
// commit changed, the code license read from the root license files at
// that commit by Robotheca's own reader, never GitHub's badge, with the
// README's license lines compared. A failed check keeps the last good facts
// and records the error, shown only to admins. GitHub entries only: Gitee
// and AtomGit are checked by hand.

const MAX_LICENSE_FILES = 6;
const MAX_LICENSE_BYTES = 128 * 1024;
const MAX_README_BYTES = 512 * 1024;
const GITHUB_REPO = /^https:\/\/github\.com\/([^/]+)\/([^/]+)$/;

export type CheckOutcome =
  "checked" | "unchanged" | "failed" | "not_github" | "not_found";

/** Where each license was read (Software.licenseSources). */
export interface LicenseSources {
  commit: string;
  readAt: string;
  files: LicenseFileFact[];
  /** Why the code license is left for an editor, if it is. */
  problem: "several_licenses" | "not_recognised" | null;
  /** The licenses the README names, and those its files do not say. */
  readme: { path: string; named: string[] } | null;
  conflict: string[] | null;
}

const decode = (bytes: Uint8Array) => new TextDecoder().decode(bytes);
const json = (value: unknown) => value as Prisma.InputJsonValue;

async function readLicenses(
  source: SoftwareSource,
  owner: string,
  name: string,
  sha: string,
  now: Date,
): Promise<{ codeLicense: string | null; sources: LicenseSources }> {
  const tree = await source.tree(owner, name, sha);
  const found = classifyTree(tree);
  const files: LicenseFileFact[] = [];
  for (const path of found.licenseFiles
    .filter(isRootFile)
    .slice(0, MAX_LICENSE_FILES)) {
    const text = decode(
      await source.file(owner, name, sha, path, MAX_LICENSE_BYTES),
    );
    files.push({ path, id: identifyLicenseText(text) });
  }
  const code = codeLicenseFrom(files);

  let readme: LicenseSources["readme"] = null;
  let conflict: string[] | null = null;
  if (found.readme) {
    try {
      const text = decode(
        await source.file(owner, name, sha, found.readme, MAX_README_BYTES),
      );
      const named = readmeClaims(text).licenses;
      readme = { path: found.readme, named };
      const ids = files.flatMap((f) => (f.id ? [f.id] : []));
      const differ = ids.length > 0 ? readmeConflicts(named, ids) : [];
      conflict = differ.length > 0 ? differ : null;
    } catch (e) {
      // A README too large or gone: the license files still count.
      if (!(e instanceof GitHubError)) throw e;
    }
  }

  return {
    codeLicense: code.expression,
    sources: {
      commit: sha,
      readAt: now.toISOString(),
      files,
      problem: code.problem,
      readme,
      conflict,
    },
  };
}

/** Checks one entry and stores what it read. */
export async function checkSoftware(
  db: PrismaClient,
  source: SoftwareSource,
  softwareId: string,
  now = new Date(),
): Promise<CheckOutcome> {
  const entry = await db.software.findUnique({ where: { id: softwareId } });
  if (!entry) return "not_found";
  const match = GITHUB_REPO.exec(entry.sourceUrl);
  if (entry.platform !== "GITHUB" || !match) return "not_github";
  const [, owner, name] = match;

  try {
    const repo = await source.repo(owner, name);
    const head = await source.head(owner, name, repo.defaultBranch);
    const release = await source.latestRelease(owner, name);
    // The license files only when the newest commit changed (or were never
    // read): an unchanged repository costs three calls.
    const sameCommit =
      head.sha === entry.sourceRef && entry.licenseSources !== null;
    const licenses = sameCommit
      ? null
      : await readLicenses(source, owner, name, head.sha, now);
    // A license the reader cannot settle (several, or an unknown text)
    // keeps the one an editor may have set by hand; a license read from the
    // files replaces it (the repository changed its license).
    const codeLicense = licenses?.codeLicense ?? entry.codeLicense;

    await db.software.update({
      where: { id: entry.id },
      data: {
        archived: repo.archived,
        defaultBranch: repo.defaultBranch,
        stars: repo.stars,
        starsAt: repo.stars === null ? null : now,
        lastCommitAt: head.date ? new Date(head.date) : null,
        latestRelease: release ? json(release) : undefined,
        sourceRef: head.sha,
        ...(licenses && {
          codeLicense,
          licenseSources: json(licenses.sources),
        }),
        commercialUse: softwareCommercialUse({ ...entry, codeLicense }),
        checkedAt: now,
        checkError: null,
      },
    });
    return sameCommit ? "unchanged" : "checked";
  } catch (e) {
    const message =
      e instanceof GitHubError
        ? `${e.code}: ${e.message}`
        : (e as Error).message || String(e);
    await db.software.update({
      where: { id: entry.id },
      data: { checkedAt: now, checkError: message.slice(0, 500) },
    });
    return "failed";
  }
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * The GitHub entries due for their weekly check (never checked first, then
 * the oldest check), at most `limit`, leaving out those already queued.
 */
export async function dueSoftwareIds(
  db: PrismaClient,
  now: Date,
  limit: number,
): Promise<string[]> {
  const queued = await db.processingJob.findMany({
    where: { kind: "software.check", status: { in: ["QUEUED", "RUNNING"] } },
    select: { input: true },
  });
  const waiting = new Set(
    queued.map((j) => (j.input as { softwareId?: string }).softwareId),
  );
  const due = await db.software.findMany({
    where: {
      platform: "GITHUB",
      OR: [
        { checkedAt: null },
        { checkedAt: { lt: new Date(now.getTime() - WEEK_MS) } },
      ],
    },
    orderBy: [{ checkedAt: { sort: "asc", nulls: "first" } }, { slug: "asc" }],
    select: { id: true },
    take: limit + waiting.size,
  });
  return due
    .map((s) => s.id)
    .filter((id) => !waiting.has(id))
    .slice(0, limit);
}
