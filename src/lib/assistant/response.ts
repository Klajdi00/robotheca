import { filesHref } from "@/lib/robots/repo-files";
import type { AskResult, Citation } from "./ask";
import { WARNINGS } from "./notices";

// What the browser gets for one question (src/app/api/assistant/route.ts):
// the answer, Robotheca's fixed texts, and links to where each cited piece
// can be read. The model that answered goes to admins only.

export interface SourceLink {
  href: string;
  label: string;
}

export type AssistantResponse =
  | { status: "sign_in" | "closed" }
  | Exclude<AskResult, { status: "answered" | "daily_limit" | "budget" }>
  | { status: "daily_limit" | "budget"; resetsAt: string }
  | {
      status: "answered";
      answer: string;
      /** "partial": the Issues line follows; "clarify": a question back. */
      kind: "answer" | "partial" | "clarify";
      /** Buttons under the answer: what to ask next. */
      followUps: string[];
      notInDocuments: boolean;
      /** A part answer on a robot page: where to ask the creator for the rest. */
      repository: string | null;
      sources: SourceLink[];
      legalNotice: string | null;
      /** Robotheca's fixed warnings, as shown above the answer. */
      warnings: string[];
      generatedAt: string;
      /** Admins only: which model answered, and the ones that failed. */
      model?: string;
      fallback?: Array<{ model: string; reason: string }>;
    };

/** Where a cited piece can be read: the creator's file, or the robot page. */
export function sourceLink(c: Citation, robotPage: boolean): SourceLink {
  const page = `/robots/${c.robotSlug}`;
  // A robot "What can I build?" recommends: its page, by its name.
  if (c.kind === "catalogue") return { href: page, label: c.robotName };
  const prefix = robotPage ? "" : `${c.robotName} · `;
  if (c.path && c.kind === "guide") {
    return {
      href: filesHref(c.robotSlug, c.path),
      label: `${prefix}${c.path}${c.heading ? ` · ${c.heading}` : ""}${
        c.translated ? " (Robotheca's translation)" : ""
      }`,
    };
  }
  if (c.kind === "parts") {
    return { href: `${page}#bom`, label: `${prefix}Parts list` };
  }
  if (c.heading?.startsWith("Build steps")) {
    return { href: `${page}#guide`, label: `${prefix}Build steps` };
  }
  return { href: page, label: `${prefix}Robotheca's facts` };
}

export function assistantResponse(
  result: AskResult,
  options: { robotPage: boolean; admin: boolean },
): AssistantResponse {
  if (result.status === "daily_limit" || result.status === "budget") {
    return { status: result.status, resetsAt: result.resetsAt.toISOString() };
  }
  if (result.status !== "answered") return result;
  const links = result.citations.map((c) => sourceLink(c, options.robotPage));
  return {
    status: "answered",
    answer: result.answer,
    kind: result.kind,
    followUps: result.followUps,
    notInDocuments: result.notInDocuments,
    repository: result.notInDocuments ? result.repository : null,
    sources: [...new Map(links.map((s) => [s.href + s.label, s])).values()],
    legalNotice: result.legalNotice,
    warnings: result.warnings.map((w) => WARNINGS[w]),
    generatedAt: result.createdAt.toISOString(),
    ...(options.admin
      ? { model: result.model, fallback: result.fallback }
      : {}),
  };
}
