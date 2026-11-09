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

/**
 * The facts not known, folded into one line (track C, the owner's choice
 * of 2026-11-09, from the Search Console review: thin robots showed a
 * column of "Unknown" rows). Null when every fact is known. A correction
 * goes to that fact's form when only one can take one, else to the list.
 */
export function unknownFacts(f: BeforeYouBuildFacts): {
  text: string;
  field?: SuggestionField;
  suggestable: boolean;
} | null {
  const missing: Array<{ term: string; field: SuggestionField | null }> = [];
  if (!f.cost.known) missing.push({ term: "total cost", field: "cost" });
  if (!f.shopLinks.known) missing.push({ term: "shop links", field: null });
  if (!f.tools.known) missing.push({ term: "tools", field: "tools" });
  if (!f.time.known) missing.push({ term: "time", field: "time" });
  if (missing.length === 0) return null;
  const terms = missing.map((m) => m.term);
  const list =
    terms.length === 1
      ? terms[0]
      : `${terms.slice(0, -1).join(", ")} and ${terms[terms.length - 1]}`;
  const fields = missing.flatMap((m) => (m.field ? [m.field] : []));
  return {
    text: `${list[0].toUpperCase()}${list.slice(1)}: not found in the creator's files.`,
    field: fields.length === 1 ? fields[0] : undefined,
    suggestable: fields.length > 0,
  };
}

function Row({
  term,
  children,
  suggest,
}: {
  term: string;
  children: ReactNode;
  suggest?: {
    slug: string;
    /** None: the list of what can be corrected. */
    field?: SuggestionField;
    open: boolean;
    label?: string;
  };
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
            label={
              suggest.label ?? `Suggest a correction: ${term.toLowerCase()}`
            }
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
  const unknown = unknownFacts(f);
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
        {f.cost.known && (
          <Row term="Total cost" suggest={suggest("cost")}>
            {f.cost.value}
          </Row>
        )}
        {shop && (
          <Row term="Parts still sold">
            <span className="font-semibold">{shop.main}</span>
            <span className="block text-[13px] text-muted">{shop.note}</span>
          </Row>
        )}
        {f.tools.known && (
          <Row term="Tools" suggest={suggest("tools")}>
            {f.tools.value}
          </Row>
        )}
        <Row term="Level" suggest={suggest("level")}>
          {f.level}
        </Row>
        {f.time.known && (
          <Row term="Time" suggest={suggest("time")}>
            {f.time.value}
          </Row>
        )}
        <Row term="Licence">{f.licence}</Row>
        {unknown && (
          <Row
            term="Not known"
            suggest={
              unknown.suggestable
                ? {
                    slug: f.slug,
                    field: unknown.field,
                    open: f.suggestionsOpen,
                    label: "Suggest a missing fact",
                  }
                : undefined
            }
          >
            <span className="text-[14px] text-text-2">{unknown.text}</span>
          </Row>
        )}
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
