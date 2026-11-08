"use server";

import { db } from "@/lib/db";
import { getUser } from "@/lib/session";
import { readWorkshopForm, workshopShown } from "@/lib/workshop";
import { saveWorkshop } from "@/lib/workshop-store";

// My workshop (track C): save the budget and tools of the signed-in person.
// Server Actions can be called directly: the user and the switch are
// checked again here.

export interface WorkshopState {
  saved?: boolean;
  error?: string;
}

export async function saveWorkshopAction(
  _previous: WorkshopState,
  form: FormData,
): Promise<WorkshopState> {
  if (!workshopShown()) return { error: "My workshop is not open yet." };
  const user = await getUser();
  if (!user) return { error: "Sign in to save your workshop." };
  const read = readWorkshopForm({
    budget: form.get("budget"),
    currency: form.get("currency"),
    tools: form.getAll("tool"),
  });
  if (!read.ok) {
    return {
      error:
        "Write your budget as a whole amount, from 1 to 1,000,000, or leave it empty.",
    };
  }
  // A personal page, made at each visit: no ready copy to refresh.
  await saveWorkshop(db, user.id, read);
  return { saved: true };
}
