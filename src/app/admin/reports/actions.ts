"use server";

import { revalidatePath } from "@/lib/cache/revalidate";
import { markCorrectionDone } from "@/lib/corrections/correction";
import { db } from "@/lib/db";
import { mailer } from "@/lib/mail";
import {
  decideReport,
  type DecisionErrors,
  type DecisionInput,
  restoreRobot,
} from "@/lib/reports/decide";
import { getUser, isAdmin } from "@/lib/session";
import { acceptSuggestion, declineSuggestion } from "@/lib/suggestions/store";
import { siteUrl } from "@/lib/site";

// An admin decides a report, or publishes a robot again after a review.
// Each action checks the admin list again.

export interface DecideState {
  errors?: DecisionErrors;
  values?: DecisionInput;
  error?: string;
  done?: { statementSent: boolean; reporterNotified: boolean };
}

const ERRORS = {
  not_allowed: "Only an admin can decide reports.",
  not_found: "This report no longer exists.",
  decided: "Someone already decided this report.",
} as const;

async function adminActor() {
  const user = await getUser();
  return user && isAdmin(user) ? { id: user.id, admin: true } : null;
}

export async function decideAction(
  reportId: string,
  _previous: DecideState,
  form: FormData,
): Promise<DecideState> {
  const actor = await adminActor();
  if (!actor) return { error: ERRORS.not_allowed };
  const text = (key: string, max: number) =>
    String(form.get(key) ?? "").slice(0, max);
  const input: DecisionInput = {
    action: text("action", 20),
    change: text("change", 500),
    ground: text("ground", 20),
    groundDetail: text("groundDetail", 1000),
    facts: text("facts", 4000),
  };
  const result = await decideReport(
    { db, mailer: mailer(), siteUrl },
    actor,
    reportId,
    input,
  );
  if (!result.ok) {
    return "errors" in result
      ? { errors: result.errors, values: input }
      : { error: ERRORS[result.error], values: input };
  }
  revalidatePath("/admin/reports");
  // A robot unpublished by the decision leaves its ready copy at once
  // (robot pages are kept 5 minutes since capacity fix 3, 2026-10-28).
  revalidatePath("/robots/[slug]", "page");
  return {
    done: {
      statementSent: result.statementSent,
      reporterNotified: result.reporterNotified,
    },
  };
}

export interface RestoreState {
  error?: string;
  done?: { told: boolean };
}

export async function restoreAction(
  decisionId: string,
  _previous: RestoreState,
  form: FormData,
): Promise<RestoreState> {
  const actor = await adminActor();
  if (!actor) return { error: ERRORS.not_allowed };
  const result = await restoreRobot(
    { db, mailer: mailer(), siteUrl },
    actor,
    decisionId,
    String(form.get("facts") ?? "").slice(0, 4000),
  );
  if (!result.ok) {
    return {
      error:
        result.error === "facts"
          ? "Write why it is published again (20 characters or more)."
          : result.error === "not_found"
            ? "This decision did not unpublish a robot."
            : ERRORS.not_allowed,
    };
  }
  revalidatePath("/admin/reports");
  revalidatePath("/robots/[slug]", "page");
  return { done: { told: result.told } };
}

/** "Report outdated info" (item 22.16b): an admin read it and checked the page. */
export async function correctionDoneAction(form: FormData): Promise<void> {
  const actor = await adminActor();
  if (!actor) return;
  await markCorrectionDone(db, String(form.get("id") ?? ""), actor.id);
  revalidatePath("/admin/reports");
}

export interface SuggestionDecideState {
  error?: string;
}

const SUGGESTION_ERRORS = {
  not_found: "This suggestion or its robot no longer exists.",
  decided: "Someone already decided this suggestion.",
  cannot_apply: "It can't be applied to this robot in one click.",
  invalid: "The robot's robotheca.yaml can't take this value.",
} as const;

/**
 * "Suggest a correction" (track A, B12): Accept changes the robot's
 * robotheca.yaml and page; Decline leaves the page as it is.
 */
export async function suggestionDecideAction(
  _previous: SuggestionDecideState,
  form: FormData,
): Promise<SuggestionDecideState> {
  const actor = await adminActor();
  if (!actor) return { error: "Only an admin can decide suggestions." };
  const id = String(form.get("id") ?? "");
  if (form.get("decision") === "decline") {
    const done = await declineSuggestion(db, id, actor.id);
    revalidatePath("/admin/reports");
    return done ? {} : { error: SUGGESTION_ERRORS.decided };
  }
  const result = await acceptSuggestion(db, id, actor.id);
  if (!result.ok) {
    return { error: result.why ?? SUGGESTION_ERRORS[result.error] };
  }
  revalidatePath("/admin/reports");
  revalidatePath(`/robots/${result.slug}`);
  return {};
}
