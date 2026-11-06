import { createHash } from "node:crypto";
import { Prisma, type PrismaClient } from "@/generated/prisma/client";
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
import { MAX_README_CHARS, readmeAllowed, readStoredReadme } from "./readme";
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
  /**
   * A licence file changed since a person reviewed the entry: the reviewed
   * licence stays on the page, the entry shows "Licence changed: check
   * again" on /admin/software until a person reviews it again (the owner,
   * 2026-11-04). What the reader found in the new files is kept beside it.
   */
  changedSinceReview?: LicenceChange;
}

export interface LicenceChange {
  at: string;
  /** The licence files added, removed or changed. */
  files: string[];
  /** What Robotheca's reader makes of the new files. */
  read: string | null;
}

/**
 * The licence files that differ between two reads: by their text's
 * fingerprint, or by the licence the reader found when the older read
 * kept no fingerprint (reads before 2026-11-04).
 */
export function changedLicenceFiles(
  before: LicenseFileFact[] | null | undefined,
  after: LicenseFileFact[],
): string[] {
  if (!before) return [];
  const old = new Map(before.map((f) => [f.path, f]));
  const changed: string[] = [];
  for (const f of after) {
    const was = old.get(f.path);
    if (!was) changed.push(f.path);
    else if (was.hash && f.hash ? was.hash !== f.hash : was.id !== f.id) {
      changed.push(f.path);
    }
    old.delete(f.path);
  }
  return [...changed, ...old.keys()];
}

const decode = (bytes: Uint8Array) => new TextDecoder().decode(bytes);
const json = (value: unknown) => value as Prisma.InputJsonValue;

async function readLicenses(
  source: SoftwareSource,
  owner: string,
  name: string,
  sha: string,
  now: Date,
): Promise<{
  codeLicense: string | null;
  sources: LicenseSources;
  /** The README as read, for the page when its licence allows (step 5). */
  readmeText: { path: string; text: string } | null;
}> {
  const tree = await source.tree(owner, name, sha);
  const found = classifyTree(tree);
  const files: LicenseFileFact[] = [];
  for (const path of found.licenseFiles
    .filter(isRootFile)
    .slice(0, MAX_LICENSE_FILES)) {
    const text = decode(
      await source.file(owner, name, sha, path, MAX_LICENSE_BYTES),
    );
    files.push({
      path,
      id: identifyLicenseText(text),
      // Tells a changed licence text from an unchanged one (a reviewed
      // licence is never replaced; checkSoftware).
      hash: createHash("sha256").update(text).digest("hex"),
    });
  }
  const code = codeLicenseFrom(files);

  let readme: LicenseSources["readme"] = null;
  let readmeText: { path: string; text: string } | null = null;
  let conflict: string[] | null = null;
  if (found.readme) {
    try {
      const text = decode(
        await source.file(owner, name, sha, found.readme, MAX_README_BYTES),
      );
      readmeText = { path: found.readme, text };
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
    readmeText,
  };
}

/** The README alone, at a commit (an unchanged repository, step 5). */
async function readReadme(
  source: SoftwareSource,
  owner: string,
  name: string,
  sha: string,
): Promise<{ path: string; text: string } | null> {
  const found = classifyTree(await source.tree(owner, name, sha));
  if (!found.readme) return null;
  try {
    return {
      path: found.readme,
      text: decode(
        await source.file(owner, name, sha, found.readme, MAX_README_BYTES),
      ),
    };
  } catch (e) {
    if (!(e instanceof GitHubError)) throw e;
    return null;
  }
}

/**
 * What to store as the entry's README (layouts step 5): the text read at
 * this commit while the code's licence allows copying it, nothing (DbNull)
 * when it no longer does or the README is gone, or undefined to keep it.
 */
async function readmeUpdate(
  source: SoftwareSource,
  repo: { owner: string; name: string; sha: string },
  read: { path: string; text: string } | null | undefined,
  stored: unknown,
  codeLicense: string | null,
  now: Date,
): Promise<Prisma.InputJsonValue | typeof Prisma.DbNull | undefined> {
  const had = readStoredReadme(stored);
  if (!readmeAllowed(codeLicense)) return had ? Prisma.DbNull : undefined;
  // The same commit, already stored: nothing to read again.
  if (read === undefined && had?.commit === repo.sha) return undefined;
  const text =
    read === undefined
      ? await readReadme(source, repo.owner, repo.name, repo.sha)
      : read;
  if (!text || text.text.length > MAX_README_CHARS) {
    return had ? Prisma.DbNull : undefined;
  }
  return {
    path: text.path,
    commit: repo.sha,
    text: text.text,
    readAt: now.toISOString(),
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
    // files replaces it (the repository changed its license). A licence a
    // person reviewed is never replaced (the owner, 2026-11-04): when a
    // licence file itself changed, the entry is marked for a new review.
    const reviewed = entry.review !== null;
    const before = entry.licenseSources as Partial<LicenseSources> | null;
    const changed =
      licenses && reviewed
        ? changedLicenceFiles(before?.files, licenses.sources.files)
        : [];
    const change: LicenceChange | undefined =
      changed.length > 0
        ? { at: now.toISOString(), files: changed, read: licenses!.codeLicense }
        : (before?.changedSinceReview ?? undefined);
    const sources = licenses && {
      ...licenses.sources,
      ...(reviewed && change && { changedSinceReview: change }),
    };
    const codeLicense = reviewed
      ? entry.codeLicense
      : (licenses?.codeLicense ?? entry.codeLicense);
    // The README for the page, under the licence just settled (step 5).
    const readme = await readmeUpdate(
      source,
      { owner, name, sha: head.sha },
      licenses ? licenses.readmeText : undefined,
      entry.readme,
      codeLicense,
      now,
    );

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
        ...(sources && {
          codeLicense,
          licenseSources: json(sources),
        }),
        commercialUse: softwareCommercialUse({ ...entry, codeLicense }),
        ...(readme !== undefined && { readme }),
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
