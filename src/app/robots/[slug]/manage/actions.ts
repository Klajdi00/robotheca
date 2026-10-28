"use server";

import { revalidatePath } from "@/lib/cache/revalidate";
import { redirect } from "next/navigation";
import { actorOf, importDeps } from "@/lib/import/deps";
import { claimRobot, removeRobot, startEdit } from "@/lib/import/service";
import {
  addOrderLink,
  editRobothecaRobot,
  ORDER_LINK_ERRORS,
  type OrderLinkResult,
  removeOrderLink,
} from "@/lib/robots/admin-edit";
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

/** An admin corrects a robot Robotheca suggested (not claimed yet). */
export async function adminEditAction(slug: string, form: FormData) {
  const user = await getUser();
  if (!user) redirect(`/login?next=/robots/${slug}/manage`);
  const text = (key: string, max: number) =>
    String(form.get(key) ?? "").slice(0, max);
  const result = await editRobothecaRobot(
    importDeps().db,
    actorOf(user),
    slug,
    {
      name: text("name", 200),
      summary: text("summary", 400),
      category: text("category", 40),
      difficulty: text("difficulty", 40),
      related: text("related", 2000),
      origin: text("origin", 10),
    },
  );
  if (result.ok) {
    revalidatePath(`/robots/${slug}`);
    revalidatePath("/explore");
    redirect(`/robots/${slug}/manage?saved=1`);
  }
  const why =
    "errors" in result
      ? Object.entries(result.errors)
          .map(([field, message]) => `${field}: ${message}`)
          .join("; ")
      : (MESSAGES[result.error] ?? "Only an admin can do this.");
  redirect(`/robots/${slug}/manage?error=${encodeURIComponent(why)}`);
}

/**
 * "Order this board" (2026-10-14): an admin adds the creator's own PCBWay or
 * Elecrow project, once they have checked that its author is the robot's
 * creator (the required box), or removes a link.
 */
export async function addOrderLinkAction(slug: string, form: FormData) {
  const user = await getUser();
  if (!user) redirect(`/login?next=/robots/${slug}/manage`);
  const result = await addOrderLink(importDeps().db, actorOf(user), slug, {
    url: String(form.get("url") ?? "").slice(0, 500),
    creatorChecked: form.get("creatorChecked") === "yes",
  });
  orderLinkDone(slug, result);
}

export async function removeOrderLinkAction(slug: string, url: string) {
  const user = await getUser();
  if (!user) redirect(`/login?next=/robots/${slug}/manage`);
  const result = await removeOrderLink(
    importDeps().db,
    actorOf(user),
    slug,
    url.slice(0, 500),
  );
  orderLinkDone(slug, result);
}

function orderLinkDone(slug: string, result: OrderLinkResult): never {
  if (result.ok) {
    revalidatePath(`/robots/${slug}`);
    redirect(`/robots/${slug}/manage?saved=1`);
  }
  redirect(
    `/robots/${slug}/manage?error=${encodeURIComponent(ORDER_LINK_ERRORS[result.error])}`,
  );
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
  // Its page is a ready copy (capacity fix 3, 2026-10-28): it goes at once.
  revalidatePath(`/robots/${slug}`);
  redirect("/explore");
}
