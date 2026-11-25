import type { Analysis } from "@/lib/import/analyse";
import { listKey } from "@/lib/robots/folder";
import type { Draft } from "@/lib/import/draft";
import type { ScoreFacts } from "./buildability";
import { isCodeLink, partsListDocument } from "./facts";
import { correctedTreeFacts } from "./tree-corrections";

// The score an import will get when published (Phase 9), from the
// repository's analysis and the robot card being edited. Install and run
// instructions are read from the documents after publishing: they count
// nothing here, and the review says so.

export function factsFromImport(
  analysis: Analysis,
  draft: Draft,
): ScoreFacts | null {
  if (!analysis.score) return null;
  const measured = {
    ...analysis.score,
    tree: correctedTreeFacts(
      listKey({ sourceRepo: analysis.repo.url, folder: analysis.folder }),
      analysis.score.tree,
    ),
  };
  const files = draft.files ?? {};
  const links = draft.external_links ?? [];
  const urdf = files.urdf
    ? analysis.urdfs.find((u) => u.path === files.urdf && !u.error)
    : undefined;
  return {
    printableParts: Math.max(
      measured.tree.printableParts,
      files.parts_3d ? 1 : 0,
    ),
    cadFiles: Math.max(measured.tree.cadFiles, files.cad ? 1 : 0),
    cadLink: links.some((l) => l.type === "cad"),
    linkedPartsList: links.some((l) => l.type === "bom"),
    partsListDocument:
      partsListDocument([], files.bom) ??
      measured.tree.partsListDocument ??
      null,
    linkedCode: links.some((l) => isCodeLink(l, analysis.repo.url)),
    urdf: urdf ? { missing: urdf.missing } : null,
    // The parts list measured is the one the card keeps.
    bom: files.bom && files.bom === analysis.bom?.path ? measured.bom : null,
    code: measured.tree.code,
    howToRun: null,
    framework: draft.software?.framework ?? null,
    readme: measured.readme,
    buildSteps: draft.build_steps?.length ?? 0,
    simulationFiles: Math.max(
      measured.tree.simulationFiles,
      files.simulation ? 1 : 0,
    ),
    hardwareLicense: draft.license?.hardware || "NONE",
    softwareLicense: draft.license?.software || "NONE",
    closedParts: (draft.closed_parts ?? []).map((p) => p.name),
  };
}
