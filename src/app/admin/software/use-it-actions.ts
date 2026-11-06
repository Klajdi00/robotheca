"use server";

import { revalidatePath } from "@/lib/cache/revalidate";
import { db } from "@/lib/db";
import { githubReader } from "@/lib/github";
import { getUser, isAdmin } from "@/lib/session";
import {
  addUseItBlock,
  approveUseItBlock,
  removeUseItBlock,
} from "@/lib/software/use-it-save";

// "Use it" blocks (layouts step 4): an admin adds the creator's own command
// on /admin/software/<slug>/use-it (saved only when it is word for word in
// the file at the commit named, and approved at once: the admin is the one
// checking it), and approves or rejects the batches' pending blocks on
// /admin/use-it, 20 at a time (the owner's decision 6, 2026-11-04).

export interface UseItState {
  error?: string;
  saved?: string;
  values?: { label: string; code: string; sourceUrl: string };
}

const refresh = (slug: string) => {
  revalidatePath(`/admin/software/${slug}/use-it`);
  revalidatePath("/admin/use-it");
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
    status: "approved",
  });
  if (!outcome.ok) return { error: outcome.reason, values };
  refresh(slug);
  return {
    saved: `Saved "${outcome.block.label}": lines ${outcome.block.source.lines.join("–")} of ${outcome.block.source.path}.`,
  };
}

/** Rejects a pending block, or removes a shown one: it leaves the entry. */
export async function removeUseItAction(
  softwareId: string,
  slug: string,
  id: string,
): Promise<void> {
  const user = await getUser();
  if (!user || !isAdmin(user)) return;
  if (await removeUseItBlock(db, softwareId, id)) refresh(slug);
}

export async function approveUseItAction(
  softwareId: string,
  slug: string,
  id: string,
): Promise<void> {
  const user = await getUser();
  if (!user || !isAdmin(user)) return;
  if (await approveUseItBlock(db, softwareId, id, user.id)) refresh(slug);
}

/** Approves every block the queue shows ("softwareId:id" pairs). */
export async function approveShownUseItAction(form: FormData): Promise<void> {
  const user = await getUser();
  if (!user || !isAdmin(user)) return;
  const slugs = new Set<string>();
  for (const value of form.getAll("block").slice(0, 20)) {
    const [softwareId, id, slug] = String(value).split(":");
    if (!softwareId || !id || !slug) continue;
    if (await approveUseItBlock(db, softwareId, id, user.id)) slugs.add(slug);
  }
  for (const slug of slugs) refresh(slug);
}
