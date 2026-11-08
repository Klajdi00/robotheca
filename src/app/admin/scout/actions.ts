"use server";

import { revalidatePath } from "@/lib/cache/revalidate";
import { db } from "@/lib/db";
import { type PasteOutcome, pasteLinks } from "@/lib/scout/paste";
import { getUser, isAdmin } from "@/lib/session";

// The owner's paste box (track B, docs/SCOUT_PLAN.md): the day's links into
// the survey queue, read by the worker like scout finds.

export interface PasteState {
  outcome?: PasteOutcome;
  error?: string;
}

const MAX_TEXT = 20_000;

export async function pasteLinksAction(
  _previous: PasteState,
  form: FormData,
): Promise<PasteState> {
  const user = await getUser();
  if (!user || !isAdmin(user)) return { error: "Only an admin can do this." };
  const text = String(form.get("links") ?? "").slice(0, MAX_TEXT);
  if (!text.trim()) return { error: "Paste one link or more." };
  const outcome = await pasteLinks(db, text);
  if (outcome.added.length > 0) {
    revalidatePath("/admin/scout");
    revalidatePath("/admin/survey");
  }
  return { outcome };
}
