"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "@/lib/cache/revalidate";
import { db } from "@/lib/db";
import { publishGuide, rejectGuide } from "@/lib/guides/review";
import { getUser, isAdmin } from "@/lib/session";

// A person publishes or rejects a step-by-step guide (docs/GUIDES_PLAN.md).
// Admins only, checked here again: actions are reachable by direct POST.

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

export async function publishGuideAction(form: FormData): Promise<void> {
  const user = await admin();
  if (!user) return;
  const id = String(form.get("id") ?? "");
  const result = await publishGuide(db, id, user.id);
  const slug = await robotSlug(id);
  if (result === "ok" && slug) revalidatePath(`/robots/${slug}`);
  revalidatePath("/admin/guides");
  redirect(
    `/admin/guides/${encodeURIComponent(id)}?done=${result === "ok" ? "published" : result}`,
  );
}

export async function rejectGuideAction(form: FormData): Promise<void> {
  const user = await admin();
  if (!user) return;
  const id = String(form.get("id") ?? "");
  const reason = String(form.get("reason") ?? "");
  const result = await rejectGuide(db, id, user.id, reason);
  revalidatePath("/admin/guides");
  redirect(
    `/admin/guides/${encodeURIComponent(id)}?done=${result === "ok" ? "rejected" : result}`,
  );
}
