import { Prisma, type PrismaClient } from "@/generated/prisma/client";
import { GitHubError, type GitHubReader } from "@/lib/github/types";
import {
  blockId,
  findInSource,
  parseSourceUrl,
  readUseIt,
  USE_IT_MAX_BLOCKS,
  USE_IT_MAX_CODE,
  USE_IT_MAX_LABEL,
  type UseItBlock,
} from "./use-it";

// Saving a "Use it" block (layouts step 4): the file is read through the
// GitHub reader at the pinned commit, as text, never run, and the block is
// refused unless its code is in it word for word (src/lib/software/use-it.ts).
// A block from a batch waits as "pending" until the owner approves it on
// /admin/use-it; one an admin adds on the entry's admin page is that
// admin's own check, so it is approved at once.

const MAX_FILE_BYTES = 1024 * 1024;

export type UseItOutcome =
  { ok: true; block: UseItBlock } | { ok: false; reason: string };

export async function addUseItBlock(
  db: PrismaClient,
  reader: GitHubReader,
  input: {
    softwareId: string;
    label: string;
    code: string;
    sourceUrl: string;
    by: string;
    /**
     * "approved" only by the one checking it: an admin adding it, or the
     * review agent under the owner's rules of 2026-11-06.
     */
    status: UseItBlock["status"];
    /** For a pending block: why it waits for the owner. */
    note?: string;
    /**
     * "link": the page links to the creator's steps instead of showing the
     * code (which the guard still checks), with linkNote as its one line.
     */
    show?: UseItBlock["show"];
    linkNote?: string;
    now?: Date;
  },
): Promise<UseItOutcome> {
  const label = input.label.trim();
  const code = input.code.replace(/\r\n?/g, "\n");
  if (!label || label.length > USE_IT_MAX_LABEL) {
    return {
      ok: false,
      reason: `A label of 1 to ${USE_IT_MAX_LABEL} characters, the creator's own heading.`,
    };
  }
  if (!code.trim() || code.length > USE_IT_MAX_CODE) {
    return {
      ok: false,
      reason: `The code: 1 to ${USE_IT_MAX_CODE} characters.`,
    };
  }
  const source = parseSourceUrl(input.sourceUrl);
  if (!source) {
    return {
      ok: false,
      reason:
        "The source: a file's address on GitHub at a full commit (…/blob/<40-character commit>/<path>), not a branch.",
    };
  }
  const entry = await db.software.findUnique({
    where: { id: input.softwareId },
    select: { useIt: true },
  });
  if (!entry) return { ok: false, reason: "This entry no longer exists." };
  const blocks = readUseIt(entry.useIt);
  if (blocks.length >= USE_IT_MAX_BLOCKS) {
    return {
      ok: false,
      reason: `At most ${USE_IT_MAX_BLOCKS} blocks: remove one first.`,
    };
  }
  const [owner, name] = source.repo.split("/");
  let text: string;
  try {
    text = new TextDecoder().decode(
      await reader.file(
        owner,
        name,
        source.commit,
        source.path,
        MAX_FILE_BYTES,
      ),
    );
  } catch (e) {
    return {
      ok: false,
      reason:
        e instanceof GitHubError && e.code === "not_found"
          ? `${source.path} is not in ${source.repo} at ${source.commit.slice(0, 7)}.`
          : `GitHub did not give the file: ${(e as Error).message}`,
    };
  }
  const lines = findInSource(code, text);
  if (!lines) {
    return {
      ok: false,
      reason: `Not saved: this code is not word for word in ${source.path} at ${source.commit.slice(0, 7)}. Copy it from the file itself.`,
    };
  }
  const now = (input.now ?? new Date()).toISOString();
  const kept = code.replace(/^\n+|\s+$/g, "");
  const block: UseItBlock = {
    id: blockId({ label, code: kept, source }),
    label,
    code: kept,
    source: { ...source, lines },
    checkedBy: input.by,
    checkedAt: now,
    status: input.status,
    ...(input.note?.trim() && { note: input.note.trim().slice(0, 300) }),
    show: input.show ?? "code",
    ...(input.show === "link" &&
      input.linkNote?.trim() && {
        linkNote: input.linkNote.trim().slice(0, 300),
      }),
    ...(input.status === "approved" && {
      approvedBy: input.by,
      approvedAt: now,
    }),
  };
  if (blocks.some((b) => b.id === block.id)) {
    return { ok: false, reason: "This block is already on the entry." };
  }
  await save(db, input.softwareId, [...blocks, block]);
  return { ok: true, block };
}

/** Stored without its id (made from the content each time it is read). */
const save = (db: PrismaClient, softwareId: string, blocks: UseItBlock[]) =>
  db.software.update({
    where: { id: softwareId },
    data: {
      useIt: blocks.map(({ id: _id, ...rest }) => rest) as unknown as object[],
    },
  });

/** Removes the block with this id; false when there is none. */
export async function removeUseItBlock(
  db: PrismaClient,
  softwareId: string,
  id: string,
): Promise<boolean> {
  const entry = await db.software.findUnique({
    where: { id: softwareId },
    select: { useIt: true },
  });
  const blocks = readUseIt(entry?.useIt);
  const kept = blocks.filter((b) => b.id !== id);
  if (!entry || kept.length === blocks.length) return false;
  await save(db, softwareId, kept);
  return true;
}

/** The owner approves a pending block: from now on the page shows it. */
export async function approveUseItBlock(
  db: PrismaClient,
  softwareId: string,
  id: string,
  by: string,
  now = new Date(),
): Promise<boolean> {
  const entry = await db.software.findUnique({
    where: { id: softwareId },
    select: { useIt: true },
  });
  const blocks = readUseIt(entry?.useIt);
  const block = blocks.find((b) => b.id === id);
  if (!entry || !block || block.status === "approved") return false;
  block.status = "approved";
  block.approvedBy = by;
  block.approvedAt = now.toISOString();
  await save(db, softwareId, blocks);
  return true;
}

export interface PendingUseIt {
  softwareId: string;
  slug: string;
  name: string;
  block: UseItBlock;
}

/**
 * The blocks waiting for the owner, the oldest saved first, at most
 * `limit` (the owner checks them 20 at a time), with how many wait in all.
 */
export async function pendingUseIt(
  db: PrismaClient,
  limit = 20,
): Promise<{ total: number; blocks: PendingUseIt[] }> {
  const entries = await db.software.findMany({
    where: { NOT: { useIt: { equals: Prisma.DbNull } } },
    select: { id: true, slug: true, name: true, useIt: true },
  });
  const all = entries
    .flatMap((e) =>
      readUseIt(e.useIt)
        .filter((b) => b.status === "pending")
        .map((block) => ({
          softwareId: e.id,
          slug: e.slug,
          name: e.name,
          block,
        })),
    )
    .sort(
      (a, b) =>
        a.block.checkedAt.localeCompare(b.block.checkedAt) ||
        a.slug.localeCompare(b.slug),
    );
  return { total: all.length, blocks: all.slice(0, limit) };
}
