import type { PrismaClient } from "@/generated/prisma/client";
import { GitHubError, type GitHubReader } from "@/lib/github/types";
import {
  findInSource,
  parseSourceUrl,
  USE_IT_MAX_CODE,
  USE_IT_MAX_LABEL,
  type UseItSource,
} from "@/lib/software/use-it";
import {
  isSimTool,
  readSimCommand,
  type SimCommand,
  SIM_TOOLS,
  type SimTool,
} from "./commands";

// Saving a simulation command (BUILD_PLAN 2b): the documentation file is
// read through the GitHub reader at its pinned commit, as text, never run,
// and the command is refused unless its code is in it word for word
// (findInSource, the guard of "Use it"). A command is saved "pending"; a
// person approves it after reading it at its lines (approveSimCommand),
// and only then the robot pages show it.

const MAX_FILE_BYTES = 1024 * 1024;
/** At most this many commands per tool. */
export const SIM_MAX_COMMANDS = 6;

export type SimCommandOutcome =
  { ok: true; command: SimCommand } | { ok: false; reason: string };

export interface SimCommandInput {
  tool: string;
  label: string;
  code: string;
  /** The file on GitHub at a full commit (…/blob/<40 hex>/<path>). */
  sourceUrl: string;
  /** The example path in the code the visitor replaces, if any. */
  placeholder?: string;
  position?: number;
}

/** What the guard found: the command as it would be saved, or why not. */
export type SimCommandCheck =
  | {
      ok: true;
      tool: SimTool;
      label: string;
      code: string;
      placeholder: string | null;
      source: UseItSource;
    }
  | { ok: false; reason: string };

/**
 * The guard, without writing anything: the file read at its commit, and
 * the code found in it word for word (a dry run uses it alone).
 */
export async function checkSimCommand(
  reader: GitHubReader,
  input: SimCommandInput,
): Promise<SimCommandCheck> {
  if (!isSimTool(input.tool))
    return { ok: false, reason: `The tool: one of ${SIM_TOOLS.join(", ")}.` };
  const label = input.label.trim();
  const code = input.code.replace(/\r\n?/g, "\n");
  if (!label || label.length > USE_IT_MAX_LABEL)
    return {
      ok: false,
      reason: `A label of 1 to ${USE_IT_MAX_LABEL} characters, the documentation's own heading.`,
    };
  if (!code.trim() || code.length > USE_IT_MAX_CODE)
    return {
      ok: false,
      reason: `The code: 1 to ${USE_IT_MAX_CODE} characters.`,
    };
  const placeholder = input.placeholder?.trim() || null;
  if (placeholder && !code.includes(placeholder))
    return {
      ok: false,
      reason: `The example path "${placeholder}" is not in the code.`,
    };
  const source = parseSourceUrl(input.sourceUrl);
  if (!source)
    return {
      ok: false,
      reason:
        "The source: a file's address on GitHub at a full commit (…/blob/<40-character commit>/<path>), not a branch.",
    };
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
  if (!lines)
    return {
      ok: false,
      reason: `Not saved: this code is not word for word in ${source.path} at ${source.commit.slice(0, 7)}. Copy it from the file itself.`,
    };
  return {
    ok: true,
    tool: input.tool,
    label,
    code: code.replace(/^\n+|\s+$/g, ""),
    placeholder,
    source: { ...source, lines },
  };
}

/** Saves a command that passes the guard, as "pending". */
export async function addSimCommand(
  db: PrismaClient,
  reader: GitHubReader,
  input: SimCommandInput & { by: string; now?: Date },
): Promise<SimCommandOutcome> {
  const checked = await checkSimCommand(reader, input);
  if (!checked.ok) return checked;
  const { tool, label, code, placeholder, source } = checked;
  const count = await db.simCommand.count({ where: { tool } });
  if (count >= SIM_MAX_COMMANDS)
    return {
      ok: false,
      reason: `At most ${SIM_MAX_COMMANDS} commands for ${tool}.`,
    };
  const same = await db.simCommand.findFirst({
    where: {
      tool,
      code,
      sourceRepo: source.repo,
      sourcePath: source.path,
      sourceCommit: source.commit,
    },
    select: { id: true },
  });
  if (same) return { ok: false, reason: "This command is already saved." };
  const row = await db.simCommand.create({
    data: {
      tool,
      position: input.position ?? count,
      label,
      code,
      sourceRepo: source.repo,
      sourcePath: source.path,
      sourceCommit: source.commit,
      lineStart: source.lines[0],
      lineEnd: source.lines[1],
      placeholder,
      checkedBy: input.by,
      checkedAt: input.now ?? new Date(),
      status: "pending",
    },
  });
  return { ok: true, command: readSimCommand(row)! };
}

/** A person approves a pending command: from now on the pages show it. */
export async function approveSimCommand(
  db: PrismaClient,
  id: string,
  by: string,
  now = new Date(),
): Promise<boolean> {
  const { count } = await db.simCommand.updateMany({
    where: { id, status: "pending" },
    data: { status: "approved", approvedBy: by, approvedAt: now },
  });
  return count === 1;
}

/** Every stored command as the pages read them (malformed rows left out). */
export async function storedSimCommands(
  db: PrismaClient,
  status?: SimCommand["status"],
): Promise<SimCommand[]> {
  const rows = await db.simCommand.findMany({
    where: status ? { status } : {},
    orderBy: [{ tool: "asc" }, { position: "asc" }, { id: "asc" }],
  });
  return rows.flatMap((r) => readSimCommand(r) ?? []);
}
