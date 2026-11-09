import type { ReactNode } from "react";
import type { ShopLinks } from "@/lib/before-you-build/shop-links";
import { type SuggestionField, suggestPath } from "@/lib/suggestions/fields";
import { SuggestLink } from "./suggest-link";

// "Before you build" (track A, B12, the owner's yes of 2026-11-08;
// docs/proposals/B12-before-you-build.md): the facts a builder needs to
// judge a build, at the top of every robot page. Each row shows the fact,
// or "Unknown" with why: never a guess (docs/VISION.md, CLAUDE.md: no fake
// numbers). The cost and the licences are the page's own (passed in), so
// the card and the page never disagree.

/** A fact, or why it is unknown. */
export type Fact<T> = { known: true; value: T } | { known: false; why: string };

export interface BeforeYouBuildFacts {
  slug: string;
  /** The page's cost, as it shows it (price, "How we got this number"). */
  cost: Fact<ReactNode>;
  shopLinks: Fact<ShopLinks>;
  tools: Fact<string>;
  level: string;
  /** "8 h hands-on, 40 h printing". */
  time: Fact<string>;
  /** The page's licences and commercial use, as it shows them. */
  licence: ReactNode;
  /** "commit 5f6d2b8, read on 4 Oct 2026", or the commit alone. */
  readFrom: string;
  /** "Suggest a correction" is open (src/lib/suggestions/fields.ts). */
  suggestionsOpen: boolean;
}

const day = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeZone: "UTC",
});
export const cardDay = (d: Date) => day.format(d);

const linkClass =
  "text-link underline underline-offset-4 hover:text-link-hover";

function Unknown({ why }: { why: string }) {
  return (
    <>
      <span className="font-semibold text-text">Unknown</span>
      <span className="block text-[13px] font-normal text-muted">{why}</span>
    </>
  );
}

function Row({
  term,
  children,
  suggest,
}: {
  term: string;
  children: ReactNode;
  suggest?: { slug: string; field: SuggestionField; open: boolean };
}) {
  return (
    <div className="grid grid-cols-[minmax(0,8rem)_minmax(0,1fr)] gap-x-4 border-b border-border py-2.5 last:border-b-0 sm:grid-cols-[minmax(0,9rem)_minmax(0,1fr)]">
      <dt className="text-[14px] text-muted">{term}</dt>
      <dd className="min-w-0 text-[15px] [overflow-wrap:anywhere]">
        {children}
        {suggest && (
          <SuggestLink
            href={suggestPath(suggest.slug, suggest.field)}
            open={suggest.open}
            label={`Suggest a correction: ${term.toLowerCase()}`}
            className={`mt-0.5 flex min-h-11 items-center text-[13px] sm:min-h-0 ${linkClass}`}
          >
            Suggest a correction
          </SuggestLink>
        )}
      </dd>
    </div>
  );
}

export function shopLinksText(s: ShopLinks): { main: string; note: string } {
  if (s.checked === 0) {
    return {
      main: `${s.total} shop ${s.total === 1 ? "link" : "links"}, not checked yet`,
      note: "Robotheca checks shop links weekly, only on the sites it may ask. Prices are as the creator listed them.",
    };
  }
  // Not checked: a site the check may not ask, or not reached yet.
  const notChecked = s.notChecked > 0 ? `; ${s.notChecked} not checked` : "";
  return {
    main: `${s.answered} of ${s.checked} shop ${s.checked === 1 ? "link" : "links"} answered`,
    note: `Last checked on ${cardDay(s.checkedAt!)}${notChecked}. Prices are as the creator listed them.`,
  };
}

export function BeforeYouBuildCard({ facts }: { facts: BeforeYouBuildFacts }) {
  const f = facts;
  const suggest = (field: SuggestionField) => ({
    slug: f.slug,
    field,
    open: f.suggestionsOpen,
  });
  const shop = f.shopLinks.known ? shopLinksText(f.shopLinks.value) : null;
  return (
    <section
      aria-labelledby="before-you-build-title"
      className="rounded-card border border-border-strong bg-panel p-4 sm:p-5"
    >
      <h2
        id="before-you-build-title"
        className="text-[19px] font-extrabold tracking-[-0.01em]"
      >
        Before you build
      </h2>
      <dl className="mt-2">
        <Row term="Total cost" suggest={suggest("cost")}>
          {f.cost.known ? f.cost.value : <Unknown why={f.cost.why} />}
        </Row>
        <Row term="Parts still sold">
          {shop ? (
            <>
              <span className="font-semibold">{shop.main}</span>
              <span className="block text-[13px] text-muted">{shop.note}</span>
            </>
          ) : (
            <Unknown why={(f.shopLinks as { why: string }).why} />
          )}
        </Row>
        <Row term="Tools" suggest={suggest("tools")}>
          {f.tools.known ? f.tools.value : <Unknown why={f.tools.why} />}
        </Row>
        <Row term="Level" suggest={suggest("level")}>
          {f.level}
        </Row>
        <Row term="Time" suggest={suggest("time")}>
          {f.time.known ? f.time.value : <Unknown why={f.time.why} />}
        </Row>
        <Row term="Licence">{f.licence}</Row>
      </dl>
      <p className="mt-3 text-[13px] text-muted">
        Read from the repository at {f.readFrom}.{" "}
        <a
          href={`/robots/${f.slug}/outdated`}
          className={`inline-flex min-h-11 items-center ${linkClass}`}
        >
          Something out of date? Tell us
        </a>
      </p>
    </section>
  );
}
