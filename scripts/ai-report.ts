// Usage: npx tsx scripts/ai-report.ts
// Read only. Lists the published robots that get the "Works with AI" label
// (public beta step 3b, 2026-10-14) with the evidence behind it, as the
// site shows it in production (robots of local tests left out), so an admin
// can check it. Robots whose only evidence is Robotheca's notes come last:
// they are the ones to read first. An admin hides a wrong label by adding
// "not_ai" to the robot's labels (src/lib/robots/ai.ts).

import "dotenv/config";
import { aiEvidence, type AiEvidence } from "../src/lib/robots/ai";
import type { TreeEntry } from "../src/lib/robots/repo-files";

const proof = (e: AiEvidence) =>
  e.path ?? e.url ?? (e.source === "robot.yaml" ? "robot.yaml" : e.source);

async function main() {
  const { prisma } = await import("../src/lib/prisma-client");
  try {
    const robots = await prisma.robot.findMany({
      where: { status: "PUBLISHED", localOnly: false },
      select: {
        slug: true,
        repoTree: true,
        software: true,
        aiModels: true,
        about: true,
        labels: true,
      },
      orderBy: { slug: "asc" },
    });
    const found = robots
      .map((r) => ({
        slug: r.slug,
        evidence: aiEvidence({
          tree: r.repoTree as TreeEntry[] | null,
          software: r.software,
          aiModels: r.aiModels,
          about: r.about,
          labels: r.labels,
        }),
      }))
      .filter((r) => r.evidence.length > 0);
    const notesOnly = (r: (typeof found)[number]) =>
      r.evidence.every((e) => e.kind === "notes");
    const ordered = [
      ...found.filter((r) => !notesOnly(r)),
      ...found.filter(notesOnly),
    ];
    for (const r of ordered) {
      console.log(`${r.slug}${notesOnly(r) ? "  (notes only)" : ""}`);
      for (const e of r.evidence) {
        console.log(`  [${e.kind}] ${e.text}  <- ${proof(e)}`);
      }
    }
    const kinds = ["lerobot", "model", "code", "notes"] as const;
    console.log(
      `\n${found.length} of ${robots.length} published robots work with AI: ` +
        kinds
          .map(
            (k) =>
              `${k} ${found.filter((r) => r.evidence.some((e) => e.kind === k)).length}`,
          )
          .join(", ") +
        `; ${found.filter(notesOnly).length} on notes only.`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
