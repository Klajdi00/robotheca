"use server";

import { redirect } from "next/navigation";
import { cardInputFrom, type CardErrors } from "@/lib/import/card";
import { actorForJob, actorOf, importDeps } from "@/lib/import/deps";
import {
  type FinishError,
  loadJob,
  publishAsOwner,
  saveCard,
  startImport,
  type StartError,
  submitSuggestion,
} from "@/lib/import/service";
import { getUser } from "@/lib/session";

// Server Actions of the import pages. Each one checks the signed-in user
// again: they can be called directly, not only from the forms.

export interface StartState {
  error?: StartError | "signed_out";
  robot?: { slug: string; name: string };
  input?: string;
}

export async function startImportAction(
  _prev: StartState,
  form: FormData,
): Promise<StartState> {
  const user = await getUser();
  if (!user) return { error: "signed_out" };
  const input = String(form.get("repository") ?? "").slice(0, 300);
  const result = await startImport(importDeps(), actorOf(user), input);
  if (!result.ok) return { error: result.error, robot: result.robot, input };
  redirect(`/import/${result.jobId}`);
}

export interface CardState {
  errors?: CardErrors;
  error?: "signed_out" | "not_found" | "locked";
}

export async function saveCardAction(
  id: string,
  _prev: CardState,
  form: FormData,
): Promise<CardState> {
  const user = await getUser();
  if (!user) return { error: "signed_out" };
  const db = importDeps().db;
  const job = await loadJob(db, actorOf(user), id);
  const actor = job && actorForJob(user, job);
  if (!actor) return { error: "not_found" };
  const result = await saveCard(db, actor, id, cardInputFrom(form));
  if (!result.ok) {
    return "errors" in result
      ? { errors: result.errors }
      : { error: result.error };
  }
  // Files chosen that were never read: the card's page waits for the
  // second reading, then shows what it found.
  redirect(result.reread ? `/import/${id}` : `/import/${id}/review`);
}

export interface FinishState {
  error?: FinishError | "signed_out";
  problems?: string[];
}

export async function finishAction(
  id: string,
  _prev: FinishState,
  form: FormData,
): Promise<FinishState> {
  const user = await getUser();
  if (!user) return { error: "signed_out" };
  const deps = importDeps();
  const job = await loadJob(deps.db, actorOf(user), id);
  const actor = job && actorForJob(user, job);
  if (!job || !actor) return { error: "not_found" };
  const confirmed = form.get("confirm_ai") === "yes";
  const result =
    job.kind === "OWNER"
      ? await publishAsOwner(deps, actor, id, confirmed)
      : await submitSuggestion(deps.db, actor, id, confirmed);
  if (!result.ok) return { error: result.error, problems: result.problems };
  redirect(`/import/${id}/done`);
}
