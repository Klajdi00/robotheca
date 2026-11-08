import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MentionForm } from "@/components/admin/mention-form";
import { Container } from "@/components/layout/section";
import { getMentions } from "@/lib/data/mentions";
import { FOOTER_NAMES } from "@/lib/mentions";
import { getUser, isAdmin } from "@/lib/session";
import {
  allowQuoteAction,
  hideQuoteAction,
  removeMentionAction,
} from "./actions";

// Mentions of Robotheca (the owner, 2026-11-06, item 4b), for /press and
// the "Mentioned by" line at the bottom of every page. Admins only.

export const metadata: Metadata = {
  title: "Mentions",
  robots: { index: false },
};

const DAY = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const button =
  "inline-flex h-11 items-center rounded-button border-2 border-text px-4 text-[14px] font-semibold hover:bg-panel-2";

export default async function MentionsAdminPage() {
  const user = await getUser();
  if (!user || !isAdmin(user)) notFound();
  const mentions = await getMentions();
  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="flex flex-col gap-8 py-10 sm:py-14">
        <header>
          <h1 className="text-[clamp(28px,3.2vw,40px)] leading-tight font-extrabold">
            Mentions
          </h1>
          <p className="mt-2 max-w-[70ch] text-[16px] text-text-2">
            Shown on{" "}
            <Link href="/press" className="text-link underline">
              /press
            </Link>{" "}
            within 5 minutes. The &ldquo;Mentioned by&rdquo; line at the bottom
            of every page names only the owner&apos;s choice, in this order:{" "}
            {FOOTER_NAMES.join(", ")}. Names in plain text, never a logo; a
            quote only with the day of the yes.
          </p>
        </header>

        <section aria-labelledby="list-title" className="flex flex-col gap-3">
          <h2 id="list-title" className="text-[22px] font-extrabold">
            Listed ({mentions.length})
          </h2>
          <ul className="flex max-w-[820px] flex-col">
            {mentions.map((m) => (
              <li
                key={m.id}
                className="flex flex-col gap-2 border-b border-border py-3"
              >
                <p className="text-[15px]">
                  <span className="font-bold">{m.name}</span>
                  {m.person && (
                    <span className="text-muted"> (a person)</span>
                  )},{" "}
                  <a href={m.url} className="text-link underline">
                    {m.title}
                  </a>
                  <span className="text-muted">
                    {" "}
                    · {DAY.format(m.date)}
                    {m.language && ` · in ${m.language}`}
                  </span>
                </p>
                {m.quote && (
                  <p className="text-[14px] text-text-2">
                    &ldquo;{m.quote}&rdquo;{" "}
                    <span className="font-semibold">
                      {m.quoteAllowedOn
                        ? `Shown: yes recorded on ${DAY.format(m.quoteAllowedOn)}.`
                        : "Not shown until you record their yes."}
                    </span>
                  </p>
                )}
                <div className="flex flex-wrap gap-2">
                  {m.quote && !m.quoteAllowedOn && (
                    <form action={allowQuoteAction.bind(null, m.id)}>
                      <button type="submit" className={button}>
                        They said yes: show the quote
                      </button>
                    </form>
                  )}
                  {m.quoteAllowedOn && (
                    <form action={hideQuoteAction.bind(null, m.id)}>
                      <button type="submit" className={button}>
                        Stop showing the quote
                      </button>
                    </form>
                  )}
                  <form action={removeMentionAction.bind(null, m.id)}>
                    <button type="submit" className={button}>
                      Remove from the list
                    </button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="add-title" className="flex flex-col gap-3">
          <h2 id="add-title" className="text-[22px] font-extrabold">
            Add a mention
          </h2>
          <MentionForm />
        </section>
      </Container>
    </div>
  );
}
