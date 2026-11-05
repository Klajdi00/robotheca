"use server";

import { revalidatePath } from "@/lib/cache/revalidate";
import { redirect } from "next/navigation";
import { actorOf, importDeps } from "@/lib/import/deps";
import {
  approveSuggestion,
  type FinishError,
  rejectSuggestion,
} from "@/lib/import/service";
import {
  importCandidates,
  publishStarted,
  readCandidatesAgain,
  skipCandidates,
} from "@/lib/import/survey";
import { readLicenseByHand } from "@/lib/import/custom-license";
import { readStandardLicense } from "@/lib/import/standard-license";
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
  // The worker publishes it; the suggestion page shows the progress.
  redirect(`/admin/suggestions/${id}`);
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

// Bulk actions (Phase 7): plain forms with one checkbox per row, so they
// work without JavaScript. Each one checks the admin again.

const selectedIds = (form: FormData) =>
  form
    .getAll("id")
    .map(String)
    .filter((id) => /^[a-z0-9]{10,40}$/i.test(id))
    .slice(0, 200);

export async function importCandidatesAction(form: FormData) {
  const user = await getUser();
  if (!user) redirect("/login?next=/admin/survey");
  const result = await importCandidates(
    importDeps().db,
    actorOf(user),
    selectedIds(form),
  );
  if ("error" in result) redirect("/admin/survey?error=not_allowed");
  redirect(
    `/admin/survey?queued=${result.queued}&already=${result.alreadyThere}`,
  );
}

export async function skipCandidatesAction(form: FormData) {
  const user = await getUser();
  if (!user) redirect("/login?next=/admin/survey");
  const result = await skipCandidates(
    importDeps().db,
    actorOf(user),
    selectedIds(form),
  );
  if ("error" in result) redirect("/admin/survey?error=not_allowed");
  redirect(`/admin/survey?skipped=${result.skipped}`);
}

/** One click on /admin/survey: publish one of Robotheca's started imports. */
export async function publishStartedAction(form: FormData) {
  const user = await getUser();
  if (!user) redirect("/login?next=/admin/survey");
  const text = (key: string, max: number) =>
    String(form.get(key) ?? "").slice(0, max);
  const name = text("name", 120);
  const result = await publishStarted(
    importDeps(),
    actorOf(user),
    text("job", 40),
    {
      name,
      summary: text("summary", 200),
      category: text("category", 40),
      difficulty: text("difficulty", 40),
    },
  );
  // A robot page visited before it was published keeps its "not found"
  // copy for up to 5 minutes (capacity fix 3): made again now.
  if (result.ok) revalidatePath("/robots/[slug]", "page");
  const query = new URLSearchParams(
    result.ok
      ? { published: name }
      : {
          refused: name,
          why:
            "errors" in result
              ? Object.keys(result.errors).join(", ")
              : result.error,
        },
  );
  redirect(`/admin/survey?${query}`);
}

/** An admin reads a license by hand on one of Robotheca's imports. */
export async function readLicenseAction(form: FormData) {
  const user = await getUser();
  if (!user) redirect("/login?next=/admin/survey");
  const text = (key: string, max: number) =>
    String(form.get(key) ?? "").slice(0, max);
  const result = await readLicenseByHand(
    importDeps().db,
    actorOf(user),
    text("job", 40),
    {
      name: text("license_name", 200),
      appliesTo: text("applies_to", 20) as "both" | "hardware" | "software",
      commercialUse: text("commercial_use", 20) as "YES" | "NO" | "UNKNOWN",
      note: text("license_note", 400),
      url: text("license_url", 600),
    },
  );
  const query = new URLSearchParams(
    result.ok
      ? { licenseRead: text("name", 120) }
      : { refused: text("name", 120), why: result.error },
  );
  redirect(`/admin/survey?${query}`);
}

/** An admin records the standard licenses an import's own files state. */
export async function readStandardLicenseAction(form: FormData) {
  const user = await getUser();
  if (!user) redirect("/login?next=/admin/survey");
  const text = (key: string, max: number) =>
    String(form.get(key) ?? "").slice(0, max);
  const result = await readStandardLicense(
    importDeps().db,
    actorOf(user),
    text("job", 40),
    {
      hardware: text("hardware", 200),
      software: text("software", 200),
      note: text("license_note", 400),
    },
  );
  const query = new URLSearchParams(
    result.ok
      ? { licenseRead: text("name", 120) }
      : { refused: text("name", 120), why: result.error },
  );
  redirect(`/admin/survey?${query}`);
}

export async function skipStartedAction(form: FormData) {
  const user = await getUser();
  if (!user) redirect("/login?next=/admin/survey");
  const result = await skipCandidates(
    importDeps().db,
    actorOf(user),
    selectedIds(form),
  );
  if ("error" in result) redirect("/admin/survey?error=not_allowed");
  redirect(`/admin/survey?skipped=${result.skipped}`);
}

export async function readAgainAction(form: FormData) {
  const user = await getUser();
  if (!user) redirect("/login?next=/admin/survey");
  const result = await readCandidatesAgain(
    importDeps().db,
    actorOf(user),
    selectedIds(form),
  );
  if ("error" in result) redirect("/admin/survey?error=not_allowed");
  redirect(`/admin/survey?status=QUEUED&reread=${result.queued}`);
}

export async function publishSelectedAction(form: FormData) {
  const user = await getUser();
  if (!user) redirect("/login?next=/admin/suggestions");
  const deps = importDeps();
  let published = 0;
  let refused = 0;
  for (const id of selectedIds(form)) {
    const result = await approveSuggestion(deps, actorOf(user), id);
    if (result.ok) published++;
    else refused++;
  }
  redirect(`/admin/suggestions?publishing=${published}&refused=${refused}`);
}

export async function rejectSelectedAction(form: FormData) {
  const user = await getUser();
  if (!user) redirect("/login?next=/admin/suggestions");
  const db = importDeps().db;
  let rejected = 0;
  for (const id of selectedIds(form)) {
    const result = await rejectSuggestion(db, actorOf(user), id, "");
    if (result.ok) rejected++;
  }
  redirect(`/admin/suggestions?rejected=${rejected}`);
}
