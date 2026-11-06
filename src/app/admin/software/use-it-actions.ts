"use server";

import { revalidatePath } from "@/lib/cache/revalidate";
import { db } from "@/lib/db";
import { githubReader } from "@/lib/github";
import { getUser, isAdmin } from "@/lib/session";
import { addUseItBlock, removeUseItBlock } from "@/lib/software/use-it-save";

// "Use it" blocks on /admin/software/<slug>/use-it (layouts step 4): an
// admin adds the creator's own command, saved only when it is word for word
// in the file at the commit named (src/lib/software/use-it-save.ts).

export interface UseItState {
  error?: string;
  saved?: string;
  values?: { label: string; code: string; sourceUrl: string };
}

const refresh = (slug: string) => {
  revalidatePath(`/admin/software/${slug}/use-it`);
  // The entry's page is a ready copy kept 5 minutes.
  revalidatePath(`/software/${slug}`);
};

export async function addUseItAction(
  softwareId: string,
  slug: string,
  _previous: UseItState,
  form: FormData,
): Promise<UseItState> {
  const user = await getUser();
  if (!user || !isAdmin(user)) {
    return { error: "Only an admin can add a block." };
  }
  const values = {
    label: String(form.get("label") ?? "").slice(0, 200),
    code: String(form.get("code") ?? "").slice(0, 8000),
    sourceUrl: String(form.get("sourceUrl") ?? "").slice(0, 600),
  };
  const outcome = await addUseItBlock(db, githubReader(), {
    softwareId,
    ...values,
    by: user.id,
  });
  if (!outcome.ok) return { error: outcome.reason, values };
  refresh(slug);
  return {
    saved: `Saved "${outcome.block.label}": lines ${outcome.block.source.lines.join("–")} of ${outcome.block.source.path}.`,
  };
}

export async function removeUseItAction(
  softwareId: string,
  slug: string,
  index: number,
): Promise<void> {
  const user = await getUser();
  if (!user || !isAdmin(user)) return;
  if (await removeUseItBlock(db, softwareId, index)) refresh(slug);
}
