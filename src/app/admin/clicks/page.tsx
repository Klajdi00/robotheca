import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/section";
import { db } from "@/lib/db";
import { type ClickKind, clickTotals } from "@/lib/links/clicks";
import { getUser, isAdmin } from "@/lib/session";

export const metadata: Metadata = {
  title: "Outbound clicks",
  robots: { index: false },
};

const link = "text-link underline underline-offset-4 hover:text-link-hover";
const KINDS: Array<[ClickKind, string]> = [
  ["shop", "Shops"],
  ["source", "Source sites"],
  ["other", "Other sites"],
];

// Outbound clicks (the owner, 2026-11-06): how many visitors Robotheca sent
// to each shop and source site, for the affiliate applications and for
// partners. Counts only, per day and per site (src/lib/links/clicks.ts).
export default async function ClicksPage() {
  const user = await getUser();
  if (!user || !isAdmin(user)) notFound();
  const now = new Date();
  const since = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 29),
  );
  const [month, first] = await Promise.all([
    clickTotals(db, since),
    db.outboundClickDay.findFirst({
      orderBy: { day: "asc" },
      select: { day: true },
    }),
  ]);
  const total = month.reduce((n, r) => n + r.count, 0);
  const from = first?.day.toISOString().slice(0, 10);

  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="flex flex-col gap-6 py-10 sm:py-14">
        <h1 className="text-[clamp(30px,3.4vw,42px)] leading-tight font-extrabold">
          Outbound clicks
        </h1>
        <p className="max-w-[70ch] text-[15px] text-text-2">
          The last 30 days (UTC): {total.toLocaleString("en")} clicks to other
          sites
          {from ? `; counted since ${from}` : "; nothing counted yet"}. Counts
          only, per day and per site: no cookie, nothing about the visitor. Only
          sites Robotheca&apos;s pages link to are counted.{" "}
          <Link href="/admin/affiliates" className={link}>
            Affiliate codes
          </Link>
        </p>
        {KINDS.map(([kind, title]) => {
          const rows = month.filter((r) => r.kind === kind);
          const sum = rows.reduce((n, r) => n + r.count, 0);
          return (
            <section key={kind} aria-labelledby={`clicks-${kind}`}>
              <h2 id={`clicks-${kind}`} className="text-[22px] font-extrabold">
                {title} ({sum.toLocaleString("en")})
              </h2>
              {rows.length === 0 ? (
                <p className="mt-2 text-[15px] text-text-2">None yet.</p>
              ) : (
                <table className="mt-2 w-full max-w-[640px] border-collapse text-[15px]">
                  <thead>
                    <tr>
                      <th
                        scope="col"
                        className="border-b-2 border-text py-1.5 text-left"
                      >
                        Site
                      </th>
                      <th
                        scope="col"
                        className="border-b-2 border-text py-1.5 text-right"
                      >
                        Clicks, 30 days
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => (
                      <tr key={r.host}>
                        <td className="border-b border-border py-1.5 break-all">
                          {r.host}
                        </td>
                        <td className="border-b border-border py-1.5 text-right">
                          {r.count.toLocaleString("en")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>
          );
        })}
      </Container>
    </div>
  );
}
