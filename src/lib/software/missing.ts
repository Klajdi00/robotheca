import { readmeAllowed } from "./readme";
import { readUseIt, shownUseIt } from "./use-it";

// What a software or AI model page leaves out because Robotheca does not
// have it (the owner, 2026-11-06: visitors see a fact only when it is
// stored; the pending ones are listed in /admin only). Pure: no database.

/** Never stored for any entry yet: said once at the top of /admin/software. */
export const NOT_STORED_ANYWHERE = [
  "GPU memory (AI models)",
  "ROS 2 distributions (software)",
];

export interface MissingFields {
  kind: "SOFTWARE" | "AI_MODEL";
  platform: string;
  summary: string | null;
  about: unknown;
  difficulty: string | null;
  checkedAt: Date | null;
  stars: number | null;
  hubReadAt: Date | null;
  weightsSource: string | null;
  weightsLicense: string | null;
  codeLicense: string | null;
  readme: unknown;
  useIt: unknown;
}

const isHuggingFace = (url: string | null) => {
  try {
    return url !== null && new URL(url).host === "huggingface.co";
  } catch {
    return false;
  }
};

/** The facts its page does not show, in the page's order. */
export function missingFacts(e: MissingFields): string[] {
  const ai = e.kind === "AI_MODEL";
  const about = (e.about ?? {}) as { points?: unknown; hardware?: unknown };
  const points = Array.isArray(about.points) ? about.points : [];
  return [
    !e.summary?.trim() && "the one-line summary",
    ai &&
      !e.hubReadAt &&
      "parameters, downloads and likes (off until Hugging Face answers)",
    !ai && e.platform !== "OTHER" && e.stars === null && "the stars",
    !e.checkedAt && "the newest commit and maintenance (not checked yet)",
    !e.difficulty && "the difficulty",
    !(typeof about.hardware === "string" && about.hardware.trim()) &&
      "the hardware it needs",
    points.length === 0 && "what it does (Robotheca's summary)",
    !e.readme &&
      readmeAllowed(e.codeLicense) &&
      "the README (read at the next check)",
    ai && !isHuggingFace(e.weightsSource) && "its page on Hugging Face",
    e.codeLicense === null && "the code license and commercial use",
    ai && e.weightsLicense === null && "the weights' license",
    shownUseIt(readUseIt(e.useIt)).length === 0 &&
      "an approved install command (the page links to the creator's steps)",
  ].filter((fact): fact is string => typeof fact === "string");
}
