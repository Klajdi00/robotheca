"use server";

import { revalidatePath } from "@/lib/cache/revalidate";
import { db } from "@/lib/db";
import { type MentionInput, readMentionForm } from "@/lib/mentions";
import { getUser, isAdmin } from "@/lib/session";

// Mentions of Robotheca (the owner, 2026-11-06, item 4b): an admin adds
// one, records the yes to showing its quote, or removes it. Each change
// shows on /press and in the "Mentioned by" line within 5 minutes.

export interface MentionFormState {
  errors?: Partial<Record<keyof MentionInput, string>>;
  error?: string;
  saved?: string;
}

const day = (value: string) => new Date(`${value}T00:00:00Z`);

const refresh = () => {
  revalidatePath("/admin/mentions");
  revalidatePath("/press");
  revalidatePath("/about");
};

export async function addMentionAction(
  _previous: MentionFormState,
  form: FormData,
): Promise<MentionFormState> {
  const user = await getUser();
  if (!user || !isAdmin(user)) return { error: "Only an admin can add one." };
  const read = readMentionForm(form);
  if (!read.ok) return { errors: read.errors };
  const m = read.mention;
  const taken = await db.mention.findUnique({ where: { url: m.url } });
  if (taken) return { errors: { url: "This address is already listed." } };
  await db.mention.create({
    data: {
      ...m,
      date: day(m.date),
      quoteAllowedOn: m.quoteAllowedOn ? day(m.quoteAllowedOn) : null,
    },
  });
  refresh();
  return { saved: `Saved: ${m.name}, ${m.title}.` };
}

/** The owner recorded the yes to showing the quote (today). */
export async function allowQuoteAction(id: string): Promise<void> {
  const user = await getUser();
  if (!user || !isAdmin(user)) return;
  const today = new Date().toISOString().slice(0, 10);
  await db.mention.updateMany({
    where: { id, quote: { not: null } },
    data: { quoteAllowedOn: day(today) },
  });
  refresh();
}

/** The quote stops showing (the yes withdrawn, or recorded by mistake). */
export async function hideQuoteAction(id: string): Promise<void> {
  const user = await getUser();
  if (!user || !isAdmin(user)) return;
  await db.mention.updateMany({
    where: { id },
    data: { quoteAllowedOn: null },
  });
  refresh();
}

/** The admin removes a mention from the list. */
export async function removeMentionAction(id: string): Promise<void> {
  const user = await getUser();
  if (!user || !isAdmin(user)) return;
  await db.mention.deleteMany({ where: { id } });
  refresh();
}
