import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/section";
import { db } from "@/lib/db";
import { isSet, shownLink } from "@/lib/links/affiliate";
import { codesForRobot, loadShopCodes } from "@/lib/links/affiliate-codes";
import { publicRobots } from "@/lib/robots/visibility";
import { getUser, isAdmin } from "@/lib/session";
import { saveCodeAction } from "./actions";

export const metadata: Metadata = {
  title: "Affiliate codes",
  robots: { index: false },
};

const field =
  "min-h-11 w-full rounded-input border border-border-strong bg-bg px-3 py-2 text-[15px] text-text";
const button =
  "inline-flex h-11 items-center rounded-button bg-accent px-4 font-semibold text-white hover:brightness-110";
const link = "text-link underline underline-offset-4 hover:text-link-hover";

interface ResearchShop {
  shop: string;
  hosts: string[];
  network: string;
  applyUrl: string | null;
  howTheCodeWorks: string;
}

async function researchShops(): Promise<ResearchShop[]> {
  try {
    const file = await readFile(
      path.join(process.cwd(), "seed", "affiliate-shops.json"),
      "utf8",
    );
    return (JSON.parse(file) as { shops: ResearchShop[] }).shops;
  } catch {
    return [];
  }
}

function CodeForm({
  shop,
  hosts,
  kind,
  param,
  value,
  template,
}: {
  shop: string;
  hosts: string[];
  kind: "param" | "wrap";
  param: string;
  value: string;
  template: string;
}) {
  return (
    <form action={saveCodeAction} className="grid gap-3 sm:grid-cols-2">
      <input type="hidden" name="shop" value={shop} />
      <label className="flex flex-col gap-1 text-[14px] font-semibold sm:col-span-2">
        Hosts it covers
        <input name="hosts" defaultValue={hosts.join(", ")} className={field} />
      </label>
      <label className="flex flex-col gap-1 text-[14px] font-semibold">
        How the code is added
        <select name="kind" defaultValue={kind} className={field}>
          <option value="param">A query parameter (Amazon&apos;s tag=)</option>
          <option value="wrap">
            A network&apos;s deep link holding {"{url}"}
          </option>
        </select>
      </label>
      <label className="flex flex-col gap-1 text-[14px] font-semibold">
        Parameter
        <input
          name="param"
          defaultValue={param}
          placeholder="tag"
          className={`${field} font-mono`}
        />
      </label>
      <label className="flex flex-col gap-1 text-[14px] font-semibold sm:col-span-2">
        Robotheca&apos;s code (empty: off)
        <input
          name="value"
          defaultValue={value}
          className={`${field} font-mono`}
        />
      </label>
      <label className="flex flex-col gap-1 text-[14px] font-semibold sm:col-span-2">
        Or the deep link, with {"{url}"} where the shop&apos;s link goes (empty:
        off)
        <input
          name="template"
          defaultValue={template}
          placeholder="https://www.awin1.com/cread.php?awinmid=…&awinaffid=…&ued={url}"
          className={`${field} font-mono`}
        />
      </label>
      <div>
        <button type="submit" className={button}>
          Save
        </button>
      </div>
    </form>
  );
}

// The owner's codes for the shops' affiliate programmes (2026-11-06): ready
// but switched off until the owner fills one in, once each shop accepts
// Robotheca. A code is added only to that shop's links that carry none,
// never in place of a creator's, and only on robots whose licence allows
// commercial use (src/lib/links/affiliate.ts, docs/REVIEW_RULES.md 6).
export default async function AffiliatesPage({
  searchParams,
}: PageProps<"/admin/affiliates">) {
  const user = await getUser();
  if (!user || !isAdmin(user)) notFound();
  const params = await searchParams;
  const [codes, research, robots] = await Promise.all([
    loadShopCodes(db),
    researchShops(),
    db.robot.findMany({
      where: publicRobots(),
      select: {
        slug: true,
        name: true,
        commercialUse: true,
        bomItems: {
          select: {
            position: true,
            name: true,
            supplierUrl: true,
            euSupplierUrl: true,
          },
          orderBy: { position: "asc" },
        },
      },
      orderBy: { name: "asc" },
    }),
  ]);
  // The links that carry Robotheca's code today, as the pages show them.
  const carrying = robots.flatMap((r) =>
    r.bomItems.flatMap((i) =>
      [i.supplierUrl, i.euSupplierUrl]
        .filter((u): u is string => Boolean(u))
        .map((u) => ({
          robot: r,
          line: i,
          shown: shownLink(u, codesForRobot(codes, r)),
        }))
        .filter((x) => x.shown.ours),
    ),
  );
  const on = codes.filter(isSet);
  const saved = typeof params.saved === "string" ? params.saved : null;
  const refused = typeof params.refused === "string" ? params.refused : null;
  const why = typeof params.why === "string" ? params.why : null;
  const known = new Set(codes.map((c) => c.shop));

  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="flex flex-col gap-6 py-10 sm:py-14">
        <h1 className="text-[clamp(30px,3.4vw,42px)] leading-tight font-extrabold">
          Affiliate codes
        </h1>
        <p className="max-w-[70ch] text-[15px] text-text-2">
          {on.length === 0
            ? "All off: no shop has a code yet, so no link on Robotheca carries one of Robotheca's."
            : `${on.length} ${on.length === 1 ? "shop has" : "shops have"} a code.`}{" "}
          A code is added only to that shop&apos;s links that carry no code,
          never in place of a creator&apos;s, and only on robots whose licence
          allows commercial use. The commission line shows beside every list
          with such a link.{" "}
          <Link href="/how-robotheca-earns" className={link}>
            How Robotheca earns
          </Link>
          {" · "}
          <Link href="/admin/clicks" className={link}>
            Outbound clicks
          </Link>
        </p>
        {saved && (
          <p role="status" className="text-[15px] font-semibold text-success">
            Saved: {saved}. Robot pages show it within a minute.
          </p>
        )}
        {refused && (
          <p role="alert" className="text-[15px] font-semibold text-warning">
            Not saved ({refused}): {why}
          </p>
        )}

        <h2 className="text-[22px] font-extrabold">
          Links that carry Robotheca&apos;s code ({carrying.length})
        </h2>
        {carrying.length === 0 ? (
          <p className="text-[15px] text-text-2">None.</p>
        ) : (
          <ul className="flex flex-col border-t border-border text-[14px]">
            {carrying.map((x, i) => (
              <li key={i} className="border-b border-border py-2">
                <Link href={`/robots/${x.robot.slug}#bom`} className={link}>
                  {x.robot.name}
                </Link>
                , line {x.line.position} ({x.line.name}):{" "}
                <span className="font-mono break-all">{x.shown.href}</span>
              </li>
            ))}
          </ul>
        )}

        {codes.length > 0 && (
          <>
            <h2 className="text-[22px] font-extrabold">Codes on record</h2>
            <ul className="flex flex-col gap-6">
              {codes.map((c) => (
                <li
                  key={c.shop}
                  className="rounded-card border border-border p-4"
                >
                  <p className="mb-3 font-bold">
                    {c.shop}: {isSet(c) ? "on" : "off (empty)"}
                  </p>
                  <CodeForm
                    shop={c.shop}
                    hosts={c.hosts}
                    kind={c.kind}
                    param={c.param ?? ""}
                    value={c.value ?? ""}
                    template={c.template ?? ""}
                  />
                </li>
              ))}
            </ul>
          </>
        )}

        <h2 className="text-[22px] font-extrabold">
          Shops with a programme (
          {research.filter((s) => !known.has(s.shop)).length} without a code)
        </h2>
        <p className="max-w-[70ch] text-[15px] text-text-2">
          From docs/affiliates/SHOPS.md (read 2026-11-06). Apply at the link,
          then, once the shop accepts Robotheca, save its code here.
        </p>
        <ul className="flex flex-col gap-6">
          {research
            .filter((s) => !known.has(s.shop))
            .map((s) => (
              <li
                key={s.shop}
                className="rounded-card border border-border p-4"
              >
                <details>
                  <summary className="inline-flex min-h-11 cursor-pointer items-center font-bold">
                    {s.shop}
                  </summary>
                  <p className="mt-1 text-[14px] text-text-2">{s.network}</p>
                  <p className="mt-1 text-[14px] text-text-2">
                    {s.howTheCodeWorks}
                  </p>
                  {s.applyUrl && (
                    <p className="mt-1 text-[14px] break-all">
                      Apply:{" "}
                      <a
                        href={s.applyUrl}
                        className={link}
                        rel="noopener noreferrer"
                      >
                        {s.applyUrl}
                      </a>
                    </p>
                  )}
                  <div className="mt-3">
                    <CodeForm
                      shop={s.shop}
                      hosts={s.hosts}
                      kind={
                        s.howTheCodeWorks.includes("deep link")
                          ? "wrap"
                          : "param"
                      }
                      param={s.shop === "Amazon" ? "tag" : ""}
                      value=""
                      template=""
                    />
                  </div>
                </details>
              </li>
            ))}
        </ul>
      </Container>
    </div>
  );
}
