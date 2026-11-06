"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "@/lib/cache/revalidate";
import { db } from "@/lib/db";
import { checkCode } from "@/lib/links/affiliate";
import { getUser, isAdmin } from "@/lib/session";

// A shop's affiliate code for Robotheca, saved by the owner (the owner,
// 2026-11-06). Admins only, checked again here. An empty code switches the
// shop off; nothing is ever deleted. Robot pages are ready copies kept 5
// minutes, so every robot page is made again at once.

export async function saveCodeAction(form: FormData) {
  const user = await getUser();
  if (!user || !isAdmin(user)) redirect("/login?next=/admin/affiliates");
  const text = (key: string, max: number) =>
    String(form.get(key) ?? "").slice(0, max);
  const checked = checkCode({
    shop: text("shop", 100),
    hosts: text("hosts", 600),
    kind: text("kind", 10),
    param: text("param", 60),
    value: text("value", 220),
    template: text("template", 1000),
  });
  if (!checked.ok) {
    redirect(
      `/admin/affiliates?${new URLSearchParams({ refused: text("shop", 100), why: checked.error })}`,
    );
  }
  const { code } = checked;
  await db.affiliateCode.upsert({
    where: { shop: code.shop },
    create: {
      shop: code.shop,
      hosts: code.hosts,
      kind: code.kind,
      param: code.param ?? null,
      value: code.value ?? null,
      template: code.template ?? null,
      updatedBy: user.id,
    },
    update: {
      hosts: code.hosts,
      kind: code.kind,
      param: code.param ?? null,
      value: code.value ?? null,
      template: code.template ?? null,
      updatedBy: user.id,
    },
  });
  revalidatePath("/robots/[slug]", "page");
  revalidatePath("/admin/affiliates");
  redirect(`/admin/affiliates?${new URLSearchParams({ saved: code.shop })}`);
}
