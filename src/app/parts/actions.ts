"use server";

import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { isEmpty, readOwned } from "@/lib/parts/owned";
import { getUser } from "@/lib/session";

// "What can I build with my parts?": save the list to the signed-in
// person's account. Signed out, the list stays in the browser.

export type SaveResult =
  { ok: true } | { ok: false; error: "sign_in" | "invalid" };

export async function saveOwnedPartsAction(
  input: unknown,
): Promise<SaveResult> {
  const user = await getUser();
  if (!user) return { ok: false, error: "sign_in" };
  const owned = readOwned(input);
  if (!owned) return { ok: false, error: "invalid" };
  // An empty list is no list: nothing kept.
  if (isEmpty(owned)) {
    await db.ownedParts.deleteMany({ where: { userId: user.id } });
    return { ok: true };
  }
  const data = {
    parts: owned.parts as unknown as Prisma.InputJsonValue,
    tools: owned.tools,
  };
  await db.ownedParts.upsert({
    where: { userId: user.id },
    create: { userId: user.id, ...data },
    update: data,
  });
  return { ok: true };
}
