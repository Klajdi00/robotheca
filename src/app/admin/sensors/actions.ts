"use server";

import { revalidatePath } from "@/lib/cache/revalidate";
import { db } from "@/lib/db";
import { SENSOR_TAGS, type SensorTag } from "@/lib/robots/sensors";
import { decideSensor } from "@/lib/robots/sensors-store";
import { getUser, isAdmin } from "@/lib/session";

// An admin confirms a "Please check" sensor tag, or says it is not this
// robot's (item 22.17). Each action checks the admin list again.

export async function sensorDecisionAction(form: FormData): Promise<void> {
  const user = await getUser();
  if (!user || !isAdmin(user)) return;
  const slug = String(form.get("slug") ?? "");
  const tag = String(form.get("tag") ?? "");
  const decision = form.get("decision");
  if (
    !SENSOR_TAGS.some((t) => t.value === tag) ||
    (decision !== "confirmed" && decision !== "rejected")
  ) {
    return;
  }
  const done = await decideSensor(db, {
    slug,
    tag: tag as SensorTag,
    decision,
    by: user.id,
  });
  if (!done) return;
  revalidatePath("/admin/sensors");
  revalidatePath(`/robots/${slug}`);
  revalidatePath("/explore");
}
