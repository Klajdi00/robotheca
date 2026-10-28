"use server";

import { revalidatePath } from "@/lib/cache/revalidate";
import { db } from "@/lib/db";
import {
  checkReview,
  type ReviewErrors,
  type ReviewInput,
  saveReview,
} from "@/lib/software/review";
import { getUser, isAdmin } from "@/lib/session";
import { publishSoftware, unpublishSoftware } from "@/lib/software/publish";
import { softwareRecommendations } from "@/lib/software/recommendations";

// An admin reviews a catalogue entry (Phase 10, step 6): the licenses
// settled by hand, closed parts, a reading of custom terms, the difficulty.
// The admin list is checked again on every action.

export interface ReviewState {
  errors?: ReviewErrors;
  values?: ReviewInput;
  error?: string;
  saved?: boolean;
}

export async function reviewAction(
  softwareId: string,
  _previous: ReviewState,
  form: FormData,
): Promise<ReviewState> {
  const user = await getUser();
  if (!user || !isAdmin(user)) {
    return { error: "Only an admin can review the catalogue." };
  }
  const text = (key: string, max: number) =>
    String(form.get(key) ?? "").slice(0, max);
  const input: ReviewInput = {
    codeLicense: text("codeLicense", 300),
    weightsLicense: text("weightsLicense", 300),
    weightsSource: text("weightsSource", 500),
    assetsLicense: text("assetsLicense", 300),
    closedParts: text("closedParts", 2000),
    commercialUseOverride: text("commercialUseOverride", 10),
    commercialUseNote: text("commercialUseNote", 600),
    difficulty: text("difficulty", 30),
    note: text("note", 600),
    dismissConflicts: form.get("dismissConflicts") === "on",
    perPackage: form.get("perPackage") === "on",
  };
  const checked = checkReview(input);
  if (!checked.ok) return { errors: checked.errors, values: input };
  const outcome = await saveReview(db, softwareId, checked.data, user.id);
  if (outcome === "not_found") {
    return { error: "This entry no longer exists.", values: input };
  }
  revalidatePath("/admin/software");
  return { saved: true };
}

export interface PublishState {
  error?: string;
  blockers?: string[];
  done?: "published" | "unpublished";
}

/** Publishes one entry when it is ready (an admin's click). */
export async function publishAction(
  slug: string,
  _previous: PublishState,
): Promise<PublishState> {
  const user = await getUser();
  if (!user || !isAdmin(user)) {
    return { error: "Only an admin can publish." };
  }
  const waiting = new Set((await softwareRecommendations()).keys());
  const result = await publishSoftware(db, slug, user.id, waiting);
  if (!result.published) return { blockers: result.blockers };
  revalidatePath("/admin/software");
  revalidatePath("/software");
  revalidatePath("/ai-models");
  // Its page is a ready copy kept 5 minutes (capacity fix 3, 2026-10-28).
  revalidatePath(`/software/${slug}`);
  return { done: "published" };
}

/** Back to draft (an admin's click). */
export async function unpublishAction(
  slug: string,
  _previous: PublishState,
): Promise<PublishState> {
  const user = await getUser();
  if (!user || !isAdmin(user)) {
    return { error: "Only an admin can unpublish." };
  }
  await unpublishSoftware(db, slug);
  revalidatePath("/admin/software");
  revalidatePath("/software");
  revalidatePath("/ai-models");
  // Its page is a ready copy kept 5 minutes (capacity fix 3, 2026-10-28).
  revalidatePath(`/software/${slug}`);
  return { done: "unpublished" };
}
