"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "@/lib/cache/revalidate";
import { getRobotSummaries } from "@/lib/data/robots";
import { db } from "@/lib/db";
import { typedSlug } from "@/lib/robots/featured";
import {
  allowAgain,
  keepOff,
  pinForWeek,
  unpin,
} from "@/lib/robots/home-photos-store";
import { getUser, isAdmin } from "@/lib/session";
import { HOME_COPY_PATH } from "@/lib/site";

// The admin's say over the home photos (the owner, 2026-11-08). Every
// action checks the admin list again; the home page's ready copy is made
// again at once.

const PAGE = "/admin/home-photos";

async function adminId(): Promise<string | null> {
  const user = await getUser();
  return user && isAdmin(user) ? user.id : null;
}

function done(query: string): never {
  revalidatePath(HOME_COPY_PATH);
  revalidatePath(PAGE);
  redirect(`${PAGE}?${query}`);
}

/** A repository the form sent: one of a published robot. */
async function knownRepo(value: FormDataEntryValue | null) {
  const repo = String(value ?? "");
  const { robots } = await getRobotSummaries();
  return robots.some((r) => r.sourceRepo === repo) ? repo : null;
}

export async function pinAction(form: FormData): Promise<void> {
  const admin = await adminId();
  if (!admin) return;
  const wanted = typedSlug(String(form.get("robot") ?? "")).toLowerCase();
  const { robots } = await getRobotSummaries();
  const robot = robots.find((r) => r.slug.toLowerCase() === wanted);
  if (!robot?.sourceRepo) done("error=unknown");
  if (!robot.image) done("error=no_photo");
  const outcome = await pinForWeek(db, robot.sourceRepo, admin, new Date());
  done(outcome.ok ? "done=pinned" : `error=${outcome.reason}`);
}

export async function unpinAction(form: FormData): Promise<void> {
  if (!(await adminId())) return;
  const repo = await knownRepo(form.get("repo"));
  if (repo) await unpin(db, repo, new Date());
  done("done=unpinned");
}

export async function keepOffAction(form: FormData): Promise<void> {
  const admin = await adminId();
  if (!admin) return;
  const repo = await knownRepo(form.get("repo"));
  if (repo) await keepOff(db, repo, admin, new Date());
  done("done=kept_off");
}

export async function allowAgainAction(form: FormData): Promise<void> {
  if (!(await adminId())) return;
  // A robot kept off may since be unpublished: any stored repository.
  const repo = String(form.get("repo") ?? "");
  if (repo) await allowAgain(db, repo);
  done("done=allowed");
}
