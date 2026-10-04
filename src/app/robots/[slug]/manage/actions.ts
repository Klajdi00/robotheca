"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { actorOf, importDeps } from "@/lib/import/deps";
import { claimRobot, removeRobot, startEdit } from "@/lib/import/service";
import { getUser } from "@/lib/session";

// The creator's actions on a robot page. Each one checks the creator again.

export interface ManageState {
  error?: string;
}

const MESSAGES: Record<string, string> = {
  not_found: "This robot does not exist any more.",
  not_creator: "Only the creator of the repository can do this.",
  confirm: "Tick the box to confirm.",
  rate_limited:
    "GitHub is limiting requests right now. Please try again in a few minutes.",
  unavailable: "GitHub did not answer. Please try again.",
};

export async function claimAction(slug: string): Promise<ManageState> {
  const user = await getUser();
  if (!user) return { error: "Please sign in first." };
  const result = await claimRobot(importDeps(), actorOf(user), slug);
  if (!result.ok) return { error: MESSAGES[result.error] };
  revalidatePath(`/robots/${slug}`);
  redirect(`/robots/${slug}/manage`);
}

export async function editAction(slug: string): Promise<ManageState> {
  const user = await getUser();
  if (!user) return { error: "Please sign in first." };
  const result = await startEdit(importDeps(), actorOf(user), slug);
  if (!result.ok) {
    return {
      error: MESSAGES[result.error] ?? "The repository could not be read.",
    };
  }
  redirect(`/import/${result.jobId}`);
}

export async function removeAction(
  slug: string,
  _prev: ManageState,
  form: FormData,
): Promise<ManageState> {
  const user = await getUser();
  if (!user) return { error: "Please sign in first." };
  if (form.get("confirm") !== "yes") return { error: MESSAGES.confirm };
  const result = await removeRobot(importDeps(), actorOf(user), slug);
  if (!result.ok) return { error: MESSAGES[result.error] };
  revalidatePath("/explore");
  redirect("/explore");
}
