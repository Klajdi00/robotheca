"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { actorOf, importDeps } from "@/lib/import/deps";
import {
  approveSuggestion,
  type FinishError,
  rejectSuggestion,
} from "@/lib/import/service";
import { getUser } from "@/lib/session";

// Admin review of suggestions. Each action checks the admin list again.

export interface ReviewState {
  error?: FinishError | "signed_out";
  problems?: string[];
}

export async function approveAction(
  id: string,
  _prev: ReviewState,
): Promise<ReviewState> {
  const user = await getUser();
  if (!user) return { error: "signed_out" };
  const result = await approveSuggestion(importDeps(), actorOf(user), id);
  if (!result.ok) return { error: result.error, problems: result.problems };
  if (result.slug) revalidatePath(`/robots/${result.slug}`);
  redirect(`/robots/${result.slug}`);
}

export async function rejectAction(
  id: string,
  _prev: ReviewState,
  form: FormData,
): Promise<ReviewState> {
  const user = await getUser();
  if (!user) return { error: "signed_out" };
  const note = String(form.get("note") ?? "");
  const result = await rejectSuggestion(
    importDeps().db,
    actorOf(user),
    id,
    note,
  );
  if (!result.ok) return { error: result.error };
  redirect("/admin/suggestions");
}
