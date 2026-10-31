"use server";

import { revalidatePath } from "@/lib/cache/revalidate";
import { db } from "@/lib/db";
import {
  publishGuide,
  rejectGuide,
  type ReviewResult,
} from "@/lib/guides/review";
import { getUser, isAdmin } from "@/lib/session";

// A person publishes or rejects a step-by-step guide (docs/GUIDES_PLAN.md).
// Admins only, checked here again: actions are reachable by direct POST.
// Every outcome comes back as a message the page shows, and is written to
// the server's log (the guide and the outcome, nobody's name): the owner's
// first Publish click on 2026-10-31 changed nothing and said nothing.

export interface ReviewState {
  status: "idle" | "published" | "rejected" | "error";
  message: string;
}

const MESSAGES: Record<Exclude<ReviewResult, "ok">, string> = {
  blocked:
    "Not published: problems are left to fix first (write the guide again).",
  not_draft:
    "Nothing changed: this guide was already published, rejected or replaced. Reload the page.",
  not_found: "Nothing changed: no such guide.",
};

const log = (action: string, id: string, outcome: string) =>
  console.info(`[guides] ${action} ${id}: ${outcome}`);

async function admin() {
  const user = await getUser();
  return user && isAdmin(user) ? user : null;
}

async function robotSlug(id: string) {
  const guide = await db.robotGuide.findUnique({
    where: { id },
    select: { robot: { select: { slug: true } } },
  });
  return guide?.robot.slug ?? null;
}

const SIGNED_OUT: ReviewState = {
  status: "error",
  message:
    "Nothing changed: you are signed out, or not as an admin. Sign in again, then try once more.",
};

export async function publishGuideAction(
  _previous: ReviewState,
  form: FormData,
): Promise<ReviewState> {
  const id = String(form.get("id") ?? "");
  const user = await admin();
  if (!user) {
    log("publish", id, "not signed in as an admin");
    return SIGNED_OUT;
  }
  const result = await publishGuide(db, id, user.id);
  log("publish", id, result);
  if (result !== "ok") return { status: "error", message: MESSAGES[result] };
  const slug = await robotSlug(id);
  if (slug) revalidatePath(`/robots/${slug}`);
  revalidatePath("/admin/guides");
  return {
    status: "published",
    message: "Published: the robot page shows it within 5 minutes.",
  };
}

export async function rejectGuideAction(
  _previous: ReviewState,
  form: FormData,
): Promise<ReviewState> {
  const id = String(form.get("id") ?? "");
  const user = await admin();
  if (!user) {
    log("reject", id, "not signed in as an admin");
    return SIGNED_OUT;
  }
  const result = await rejectGuide(
    db,
    id,
    user.id,
    String(form.get("reason") ?? ""),
  );
  log("reject", id, result);
  if (result !== "ok") return { status: "error", message: MESSAGES[result] };
  revalidatePath("/admin/guides");
  return { status: "rejected", message: "Rejected: it will not show." };
}
