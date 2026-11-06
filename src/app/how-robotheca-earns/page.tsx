import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { h2, LegalPage, link, list } from "@/components/legal/legal-page";
import { COMMISSION_LINE } from "@/components/links/commission-note";
import { db } from "@/lib/db";
import { isSet } from "@/lib/links/affiliate";
import { loadShopCodes } from "@/lib/links/affiliate-codes";
import { PUBLISHER } from "@/lib/publisher";

export const metadata: Metadata = {
  title: "How Robotheca earns",
  description:
    "Robotheca's affiliate links: which shops, what stays the creator's, and why a commission never changes what Robotheca shows or recommends.",
};

// How Robotheca earns (the owner, 2026-11-06): affiliate links and which
// shops (those with a code set on /admin/affiliates, read here, never a
// list written by hand), that creators' own codes are kept, and that a
// commission never changes what Robotheca shows or recommends.
export default async function HowRobothecaEarnsPage() {
  // Made on each visit, never when the site is built: the server builds
  // without a database (lessons.md, 2026-10-28), and the list of shops
  // follows /admin/affiliates at once.
  await connection();
  const codes = (await loadShopCodes(db)).filter(isSet);
  const shops = codes.map((c) => c.shop).sort((a, b) => a.localeCompare(b));
  return (
    <LegalPage title="How Robotheca earns" updated="6 November 2026">
      <p>
        Robotheca is free to use, and every robot&apos;s files stay free on its
        creator&apos;s pages. It is published by {PUBLISHER.name}, a French
        micro-entreprise (
        <Link href="/legal" className={link}>
          legal notice
        </Link>
        ), and can earn money from affiliate links.
      </p>

      <h2 className={h2}>Affiliate links</h2>
      <p>
        When a parts list links to a shop that has accepted Robotheca in its
        affiliate programme, the link can carry Robotheca&apos;s code. If you
        buy through it, the shop may pay Robotheca a small commission. You pay
        the same price. Beside every list and buy button with such a link,
        Robotheca says: &ldquo;{COMMISSION_LINE}&rdquo;
      </p>
      <p>
        {shops.length === 0 ? (
          <>
            <strong className="text-text">
              Today no link carries Robotheca&apos;s code
            </strong>
            : no shop&apos;s programme is switched on yet. This page lists them
            as soon as one is.
          </>
        ) : (
          <>Shops whose links can carry Robotheca&apos;s code: </>
        )}
      </p>
      {shops.length > 0 && (
        <ul className={list}>
          {shops.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      )}
      <p>
        Robotheca adds its code only on robots whose licence allows commercial
        use, and never to a link that already carries a code.
      </p>

      <h2 className={h2}>Creators&apos; own links come first</h2>
      <p>
        Many creators fund their work with their own affiliate links in their
        parts lists. Robotheca keeps those links exactly as the creator wrote
        them, codes included, and never puts its own code in their place. A
        parts list with such links says: &ldquo;Some links in this list are the
        creator&apos;s own affiliate links.&rdquo; Robotheca only removes
        tracking that pays no one (such as utm_ or fbclid parameters).
      </p>

      <h2 className={h2}>A commission never changes what we show</h2>
      <p>
        Which robots appear, their order, their score, their labels and the
        shops a parts list names come from the robots&apos; own files and
        Robotheca&apos;s published rules, never from a commission. A shop that
        pays Robotheca is not listed first, and one that pays nothing is not
        hidden. What a page recommends is the creator&apos;s choice of parts.
      </p>

      <h2 className={h2}>The click counter</h2>
      <p>
        Robotheca counts how many visitors leave for each shop and each source
        site (GitHub, Thingiverse, OSHWLab and others), per day: counts only,
        with no cookie and nothing about you. These totals show shops and
        partners how many visitors Robotheca sends them. Details:{" "}
        <Link href="/privacy#clicks" className={link}>
          Privacy
        </Link>
        .
      </p>
    </LegalPage>
  );
}
