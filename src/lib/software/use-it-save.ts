import type { PrismaClient } from "@/generated/prisma/client";
import { GitHubError, type GitHubReader } from "@/lib/github/types";
import {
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
  const block: UseItBlock = {
    label,
    code: code.replace(/^\n+|\s+$/g, ""),
    source: { ...source, lines },
    checkedBy: input.by,
    checkedAt: (input.now ?? new Date()).toISOString(),
  };
  await db.software.update({
    where: { id: input.softwareId },
    data: { useIt: [...blocks, block] as unknown as object[] },
  });
  return { ok: true, block };
}

/** Removes the block at `index`; false when there is none. */
export async function removeUseItBlock(
  db: PrismaClient,
  softwareId: string,
  index: number,
): Promise<boolean> {
  const entry = await db.software.findUnique({
    where: { id: softwareId },
    select: { useIt: true },
  });
  const blocks = readUseIt(entry?.useIt);
  if (!entry || !Number.isInteger(index) || !blocks[index]) return false;
  blocks.splice(index, 1);
  await db.software.update({
    where: { id: softwareId },
    data: { useIt: blocks as unknown as object[] },
  });
  return true;
}
