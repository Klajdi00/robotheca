import type { PrismaClient } from "@/generated/prisma/client";
import { loadSurvey } from "@/lib/import/survey";
import { enqueue } from "@/lib/jobs/queue";
import {
  PASTE_SURVEY_PREFIX,
  type PastedLinks,
  readPastedLinks,
} from "./paste-links";
import { type Known, knownRepos } from "./run";

export { PASTE_MAX_LINKS, SET_ASIDE_NOTE } from "./paste-links";

// The owner's paste box on /admin/scout (docs/SCOUT_PLAN.md, the owner's
// answers of 2026-11-06): the day's links, several at once, each read like
// a scout find. GitHub repositories go to the survey queue, matched against
// what Robotheca knows, and the worker reads their files (scout.read). An
// x.com or twitter.com link is set aside with a note and never opened;
// other sites too, since the scout reads GitHub only. Nothing here fetches.

export interface PasteOutcome {
  survey: string;
  added: string[];
  known: Array<{ url: string; why: Known }>;
  setAside: PastedLinks["setAside"];
  tooMany: number;
}

/** Adds the new repositories to the queue and asks the worker to read them. */
export async function pasteLinks(
  db: PrismaClient,
  text: string,
  now = new Date(),
): Promise<PasteOutcome> {
  const day = now.toISOString().slice(0, 10);
  const survey = `${PASTE_SURVEY_PREFIX}${day}`;
  const links = readPastedLinks(text);
  const known = await knownRepos(db, links.github);
  const fresh = links.github.filter((u) => !known.has(u.toLowerCase()));
  if (fresh.length > 0) {
    await loadSurvey(
      db,
      survey,
      fresh.map((url) => ({
        name: url.split("/").pop() ?? url,
        url,
        platform: "github",
        notes: `Pasted by the owner on ${day}.`,
      })),
      { takeOver: false },
    );
    await enqueue(db, "scout.read", { urls: fresh });
  }
  return {
    survey,
    added: fresh,
    known: links.github
      .filter((u) => known.has(u.toLowerCase()))
      .map((url) => ({ url, why: known.get(url.toLowerCase())! })),
    setAside: links.setAside,
    tooMany: links.tooMany,
  };
}
