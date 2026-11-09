"use server";

import { db } from "@/lib/db";
import { publicRobots } from "@/lib/robots/visibility";
import { getUser } from "@/lib/session";
import { suggestionsShown } from "@/lib/suggestions/fields";
import { createSuggestion } from "@/lib/suggestions/store";
import {
  PER_DAY,
  readSuggestion,
  SOURCE_MAX,
  type SuggestionErrors,
  type SuggestionInput,
} from "@/lib/suggestions/suggestion";

// "Suggest a correction" (track A, B12): signed in only, ten a day per
// person. A person at Robotheca accepts or declines each one.

export interface SuggestState {
  errors?: SuggestionErrors;
  /** The form's values, kept when it comes back with errors. */
  values?: SuggestionInput;
  error?: string;
  done?: { id: string };
}

export async function suggestAction(
  slug: string,
  _previous: SuggestState,
  form: FormData,
): Promise<SuggestState> {
  if (!suggestionsShown()) return { error: "This form is not open yet." };
  const text = (key: string, max: number) =>
    String(form.get(key) ?? "").slice(0, max);
  const input: SuggestionInput = {
    field: text("field", 20),
    amount: text("amount", 40),
    currency: text("currency", 10),
    tools: text("tools", 1000),
    level: text("level", 20),
    handsOnHours: text("handsOnHours", 40),
    printHours: text("printHours", 40),
    source: text("source", SOURCE_MAX + 100),
    credit: form.get("credit") === "yes",
  };
  const user = await getUser();
  if (!user) {
    return { values: input, error: "Sign in to suggest a correction." };
  }
  const read = readSuggestion(input);
  if (!read.ok) return { errors: read.errors, values: input };

  const robot = await db.robot.findFirst({
    where: publicRobots({ slug }),
    select: { id: true, slug: true },
  });
  if (!robot) return { error: "This robot is no longer on Robotheca." };

  const saved = await createSuggestion(db, robot, user.id, read);
  if (!saved.ok) {
    return {
      values: input,
      error: `You sent ${PER_DAY} suggestions today, the most for one day. Please try again tomorrow.`,
    };
  }
  return { done: { id: saved.id } };
}
