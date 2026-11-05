import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import { formatSpdx, parseSpdx, type SpdxNode } from "@/lib/licenses/spdx";
import type { Analysis } from "./analyse";
import type { Draft } from "./draft";
import type { LicenseReadingResult } from "./custom-license";
import { isRobothecaJob } from "./robotheca-user";
import type { Actor } from "./service";

// An admin records the standard licenses a repository's own files state, on
// one of Robotheca's imports (the owner, 2026-11-05): when the reader found
// several license files for one role (COMET's LICENSES/ folder), or a
// standard license in words it does not recognise (an Apache-2.0 notice
// instead of the full text, CC BY-NC-SA 4.0 in a project's own wrapper).
// Only SPDX ids: a license that is not one is a custom license, read by hand
// with readLicenseByHand. The import's reading of the licenses is updated,
// so the usual checks (card, sending, approval) apply as for any other.

export interface StandardReading {
  /** An SPDX expression, "NONE", or "" to keep what the reader found. */
  hardware: string;
  software: string;
  note: string;
}

type Role = "hardware" | "software";
const ROLES: Role[] = ["hardware", "software"];

function leaves(node: SpdxNode): Array<Extract<SpdxNode, { type: "license" }>> {
  return node.type === "license" ? [node] : node.children.flatMap(leaves);
}

/** The canonical expression, or why it is not a standard license. */
export function standardExpression(
  text: string,
):
  | { ok: true; expression: string; ids: string[] }
  | { ok: false; error: string } {
  const written = text.replace(/\s+/g, " ").trim();
  if (written.toUpperCase() === "NONE")
    return { ok: true, expression: "NONE", ids: [] };
  const tree = parseSpdx(written);
  if (!tree) return { ok: false, error: `Not an SPDX expression: ${written}` };
  for (const leaf of leaves(tree)) {
    if (leaf.ref || leaf.id === null)
      return {
        ok: false,
        error: `Not a standard SPDX license: ${leaf.written} (a custom text is read with "Read the license by hand")`,
      };
    if (leaf.exception && leaf.exception.id === null)
      return {
        ok: false,
        error: `Not a standard SPDX exception: ${leaf.exception.written}`,
      };
  }
  return {
    ok: true,
    expression: formatSpdx(tree),
    ids: leaves(tree).map((l) => l.id!.replace(/\+$/, "")),
  };
}

export async function readStandardLicense(
  db: PrismaClient,
  admin: Actor,
  jobId: string,
  reading: StandardReading,
  now = new Date(),
): Promise<LicenseReadingResult> {
  if (!admin.admin) return { ok: false, error: "not_allowed" };
  const job = await db.importJob.findUnique({ where: { id: jobId } });
  if (!job || !isRobothecaJob(job)) return { ok: false, error: "not_found" };
  if (job.status !== "ANALYSED") return { ok: false, error: "locked" };

  const note = reading.note.replace(/\s+/g, " ").trim();
  if (note.length > 300)
    return { ok: false, error: "The note has at most 300 characters." };
  const analysis = job.detectedFiles as unknown as Analysis;
  const found = analysis.licenses;
  const chosen: Partial<Record<Role, { expression: string; ids: string[] }>> =
    {};
  for (const role of ROLES) {
    if (!reading[role].trim()) continue;
    const result = standardExpression(reading[role]);
    if (!result.ok) return { ok: false, error: result.error };
    chosen[role] = result;
  }
  if (!chosen.hardware && !chosen.software)
    return { ok: false, error: "Give the hardware or the software license." };

  // The files that state each license: those the reader recognised as one of
  // its ids, otherwise the texts it could not read (the admin read them).
  const unread = found.problems.flatMap((p) =>
    p.code === "unrecognised" ? [p.path] : [],
  );
  const finding = (role: Role) => {
    const pick = chosen[role];
    if (!pick) return found[role];
    const stating = found.files
      .filter((f) => f.id && pick.ids.includes(f.id))
      .map((f) => f.path);
    return {
      expression: pick.expression,
      files: stating.length > 0 ? stating : unread.slice(0, 1),
    };
  };
  const licenses = {
    ...found,
    hardware: finding("hardware"),
    software: finding("software"),
    // The texts it could not read are read now, and a role with several
    // licenses is settled once chosen.
    problems: found.problems.filter(
      (p) =>
        p.code !== "unrecognised" && !(p.code === "several" && chosen[p.role]),
    ),
    readByHand: {
      id: "standard",
      by: admin.id,
      at: now.toISOString().slice(0, 10),
      ...(note && { note }),
    },
  };
  for (const role of ROLES) {
    if (!licenses[role])
      return {
        ok: false,
        error: `The ${role} license is still missing: give it too.`,
      };
  }
  const draft = (job.prefill ?? {}) as Draft;
  await db.importJob.update({
    where: { id: jobId },
    data: {
      detectedFiles: {
        ...analysis,
        licenses,
      } as unknown as Prisma.InputJsonValue,
      prefill: {
        ...draft,
        license: {
          hardware: licenses.hardware?.expression ?? "",
          software: licenses.software?.expression ?? "",
        },
      } as unknown as Prisma.InputJsonValue,
    },
  });
  return {
    ok: true,
    id: ROLES.map((role) => licenses[role]?.expression).join(" / "),
  };
}
