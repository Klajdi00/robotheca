import type { ReactNode } from "react";

// "Before you build" (B12, docs/proposals/B12-before-you-build.md): the
// facts a builder needs to judge a build, at the top of a robot page.
// Every row says "Unknown" when Robotheca does not know, with why, never a
// guess (docs/VISION.md, CLAUDE.md: no fake numbers). A PROPOSAL: on no
// page until the owner's yes; the mock-ups render it with a seed robot's
// facts.

/** A fact, or why it is unknown. */
export type Fact<T> = { known: true; value: T } | { known: false; why: string };

export interface ShopLinks {
  /** Parts with a shop link in the parts list. */
  total: number;
  /** Of those, links that answered at the last weekly check. */
  answered: number;
  /** Links on sites the check may not ask (src/lib/links/sites.ts). */
  notChecked: number;
  /** The last check's day, "6 Nov 2026". */
  checkedOn: string | null;
}

export interface BeforeYouBuildFacts {
  /** "€226.30", "$50–$60", as the robot page writes it. */
  cost: Fact<{ amount: string; source: string }>;
  shopLinks: Fact<ShopLinks>;
  tools: Fact<string[]>;
  level: Fact<string>;
  /** "8 h hands-on, 40 h printing". */
  time: Fact<string>;
  /** "Apache-2.0 (hardware and software)". */
  licence: Fact<{ text: string; commercial: string }>;
  /** Where the facts were read: "commit 5f6d2b8, read on 4 Oct 2026". */
  readFrom: string;
}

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
  /** Shown as "Suggest a correction" for this row (signed-in visitors). */
  suggest?: boolean;
}) {
  return (
    <div className="grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)] gap-x-4 border-b border-border py-2.5 last:border-b-0">
      <dt className="text-[14px] text-muted">{term}</dt>
      <dd className="min-w-0 text-[15px] [overflow-wrap:anywhere]">
        {children}
        {suggest && (
          <a
            href="#suggest"
            className="mt-0.5 block min-h-11 text-[13px] text-link underline underline-offset-4 hover:text-link-hover sm:min-h-0"
          >
            Suggest a correction
          </a>
        )}
      </dd>
    </div>
  );
}

export function BeforeYouBuildCard({
  facts,
  signedIn = false,
}: {
  facts: BeforeYouBuildFacts;
  signedIn?: boolean;
}) {
  const f = facts;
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
        <Row term="Total cost" suggest={signedIn}>
          {f.cost.known ? (
            <>
              <span className="font-semibold">{f.cost.value.amount}</span>
              <span className="block text-[13px] text-muted">
                {f.cost.value.source}
              </span>
            </>
          ) : (
            <Unknown why={f.cost.why} />
          )}
        </Row>
        <Row term="Parts still sold">
          {f.shopLinks.known ? (
            <>
              <span className="font-semibold">
                {f.shopLinks.value.answered} of{" "}
                {f.shopLinks.value.total - f.shopLinks.value.notChecked} shop
                links answered
              </span>
              <span className="block text-[13px] text-muted">
                {f.shopLinks.value.checkedOn
                  ? `Last checked on ${f.shopLinks.value.checkedOn}`
                  : "Not checked yet"}
                {f.shopLinks.value.notChecked > 0 &&
                  `; ${f.shopLinks.value.notChecked} on sites Robotheca does not check`}
                . Prices are as the creator listed them.
              </span>
            </>
          ) : (
            <Unknown why={f.shopLinks.why} />
          )}
        </Row>
        <Row term="Tools" suggest={signedIn}>
          {f.tools.known ? (
            f.tools.value.join(", ")
          ) : (
            <Unknown why={f.tools.why} />
          )}
        </Row>
        <Row term="Level" suggest={signedIn}>
          {f.level.known ? f.level.value : <Unknown why={f.level.why} />}
        </Row>
        <Row term="Time" suggest={signedIn}>
          {f.time.known ? f.time.value : <Unknown why={f.time.why} />}
        </Row>
        <Row term="Licence">
          {f.licence.known ? (
            <>
              <span className="font-semibold">{f.licence.value.text}</span>
              <span className="block text-[13px] text-muted">
                {f.licence.value.commercial}
              </span>
            </>
          ) : (
            <Unknown why={f.licence.why} />
          )}
        </Row>
      </dl>
      <p className="mt-3 text-[13px] text-muted">
        Read from the repository at {f.readFrom}.{" "}
        {signedIn ? (
          <a
            href="#suggest"
            className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-link-hover"
          >
            Something wrong? Suggest a correction
          </a>
        ) : (
          <a
            href="#outdated"
            className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-link-hover"
          >
            Something out of date? Tell us
          </a>
        )}
      </p>
    </section>
  );
}
