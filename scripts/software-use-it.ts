// Usage: npx tsx scripts/software-use-it.ts <batch.json> [--apply]
// "Use it" blocks from a reviewed batch (layouts step 4; docs/use-it/):
// each { slug, label, code, sourceUrl }, saved through the same guard as
// the admin page (src/lib/software/use-it-save.ts): the file is read at its
// commit and the block refused unless its code is word for word in it.
// The owner handed the review to the review agent on 2026-11-06: a block
// with "review": "approve" is saved approved ("link": approved, shown as a
// link to the creator's steps with its linkNote), recorded as reviewed by the
// agent on that instruction; one with "review": "owner" (a download piped
// into a shell, sudo beyond a package install, a download from another
// site, a system change, Docker) and any block without a review wait as
// pending on /admin/use-it, with "why" shown there. An entry that had
// blocks before the run is left as it is. Dry run unless --apply (the same
// check, nothing written).

import "dotenv/config";
import { readFileSync } from "node:fs";

const REVIEWER = "review-agent (the owner's instruction of 2026-11-06)";

async function main() {
  const file = process.argv[2];
  const apply = process.argv.includes("--apply");
  if (!file) throw new Error("Give a batch file");
  const batch = JSON.parse(readFileSync(file, "utf8")) as Array<{
    slug: string;
    label: string;
    code: string;
    sourceUrl: string;
    review?: "approve" | "link" | "owner";
    why?: string;
    linkNote?: string;
  }>;
  const { prisma } = await import("../src/lib/prisma-client");
  const { githubReader } = await import("../src/lib/github");
  const { addUseItBlock } = await import("../src/lib/software/use-it-save");
  const { findInSource, parseSourceUrl, readUseIt } =
    await import("../src/lib/software/use-it");
  const reader = githubReader();
  // Whether each entry had blocks before this run (then it is left alone).
  const before = new Map<string, { id: string; had: boolean } | null>();
  let ok = 0;
  let refused = 0;
  try {
    for (const b of batch) {
      if (!before.has(b.slug)) {
        const entry = await prisma.software.findUnique({
          where: { slug: b.slug },
          select: { id: true, useIt: true },
        });
        before.set(
          b.slug,
          entry
            ? { id: entry.id, had: readUseIt(entry.useIt).length > 0 }
            : null,
        );
        if (entry && readUseIt(entry.useIt).length > 0) {
          console.log(`  ${b.slug}: already has blocks, left as it is`);
        }
      }
      const entry = before.get(b.slug);
      if (!entry) {
        refused++;
        console.log(`  REFUSED ${b.slug}: no such entry`);
        continue;
      }
      if (entry.had) continue;
      if (apply) {
        const outcome = await addUseItBlock(prisma, reader, {
          softwareId: entry.id,
          label: b.label,
          code: b.code,
          sourceUrl: b.sourceUrl,
          by: REVIEWER,
          // Approved under the owner's rules (as the command, or as a link
          // to the creator's steps), or left for the owner.
          status:
            b.review === "approve" || b.review === "link"
              ? "approved"
              : "pending",
          note:
            b.review === "approve" || b.review === "link"
              ? undefined
              : (b.why ?? "Not reviewed yet."),
          show: b.review === "link" ? "link" : "code",
          linkNote: b.linkNote,
        });
        if (outcome.ok) {
          ok++;
          console.log(
            `  saved ${b.slug} "${b.label}" (L${outcome.block.source.lines.join("-")}), ${outcome.block.status}`,
          );
        } else {
          refused++;
          console.log(`  REFUSED ${b.slug} "${b.label}": ${outcome.reason}`);
        }
        continue;
      }
      const s = parseSourceUrl(b.sourceUrl);
      let lines: [number, number] | null = null;
      if (s) {
        const [owner, name] = s.repo.split("/");
        lines = findInSource(
          b.code,
          new TextDecoder().decode(
            await reader.file(owner, name, s.commit, s.path, 1024 * 1024),
          ),
        );
      }
      if (lines) ok++;
      else refused++;
      console.log(
        `  ${lines ? "would save" : "REFUSED"} ${b.slug} "${b.label}"${lines ? ` (L${lines[0]}-${lines[1]}), ${b.review === "approve" ? "approved" : "for the owner"}` : ""}`,
      );
    }
    console.log(
      `${apply ? `${ok} saved` : `Dry run: ${ok} would be saved, nothing written`}; ${refused} refused.`,
    );
    return refused ? 1 : 0;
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
