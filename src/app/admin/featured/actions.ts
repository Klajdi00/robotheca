"use server";

import { revalidatePath } from "@/lib/cache/revalidate";
import { redirect } from "next/navigation";
import { forgetFeaturedCard } from "@/lib/data/featured";
import { db } from "@/lib/db";
import {
  moveFeatured,
  removeFeatured,
  saveFeatured,
} from "@/lib/robots/featured-store";
import { getUser, isAdmin } from "@/lib/session";
import { HOME_COPY_PATH } from "@/lib/site";

// The admin picks the home page's featured robots (the owner, 2026-10-25).
// Every action checks the admin list again; a save checks every rule
// again (src/lib/robots/featured.ts).

export interface FeaturedFormState {
  reasons?: string[];
}

export async function saveFeaturedAction(
  slug: string,
  _previous: FeaturedFormState,
  form: FormData,
): Promise<FeaturedFormState> {
  const user = await getUser();
  if (!user || !isAdmin(user)) {
    return { reasons: ["Only an admin can feature a robot."] };
  }
  const text = (key: string, max: number) =>
    String(form.get(key) ?? "").slice(0, max);
  const outcome = await saveFeatured(
    db,
    {
      slug,
      photoPath: text("photoPath", 500),
      photoAlt: text("photoAlt", 400),
      photoLicense: text("photoLicense", 200),
      photoLicenseSource: text("photoLicenseSource", 500),
      notWeapon: form.get("notWeapon") === "on",
      weaponNote: text("weaponNote", 600),
    },
    user.id,
  );
  if (!outcome.ok) return { reasons: outcome.reasons };
  forgetFeaturedCard();
  revalidatePath(HOME_COPY_PATH);
  revalidatePath("/admin/featured");
  redirect("/admin/featured?saved=1");
}

async function admin() {
  const user = await getUser();
  return user !== null && isAdmin(user);
}

export async function moveFeaturedAction(form: FormData): Promise<void> {
  if (!(await admin())) return;
  const id = String(form.get("id") ?? "");
  const direction = form.get("direction") === "up" ? "up" : "down";
  await moveFeatured(db, id, direction);
  forgetFeaturedCard();
  revalidatePath(HOME_COPY_PATH);
  revalidatePath("/admin/featured");
}

export async function removeFeaturedAction(form: FormData): Promise<void> {
  if (!(await admin())) return;
  await removeFeatured(db, String(form.get("id") ?? ""));
  forgetFeaturedCard();
  revalidatePath(HOME_COPY_PATH);
  revalidatePath("/admin/featured");
}
