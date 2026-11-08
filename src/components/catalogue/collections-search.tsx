"use client";

import Link from "next/link";
import { useState } from "react";
import { matchesWords, queryWords } from "@/lib/search/words";
import { type CollectionCardData, CollectionCards } from "./collection-cards";

// The search box of /collections (item 22.10, the owner's choice 3C of
// 2026-11-08): one box for both. As you type, the cards narrow to the
// collections and types whose name matches (with the site's synonyms,
// lib/search/words.ts); "Search robots" opens Explore with the words, and
// that part works without JavaScript (a plain form). The page stays a
// ready copy: the narrowing happens in the browser.

export interface CollectionSection {
  id: string;
  title: string;
  cards: CollectionCardData[];
}

export function CollectionsSearch({
  sections,
}: {
  sections: CollectionSection[];
}) {
  const [query, setQuery] = useState("");
  const words = queryWords(query);
  const searching = words.length > 0;
  const shown = sections.map((section) => ({
    ...section,
    cards: searching
      ? section.cards.filter((c) => matchesWords(c.title, words))
      : section.cards,
  }));
  const all = sections.reduce((n, s) => n + s.cards.length, 0);
  const found = shown.reduce((n, s) => n + s.cards.length, 0);
  const text = query.trim();
  const exploreHref = `/explore?q=${encodeURIComponent(text)}`;

  return (
    <>
      <form
        action="/explore"
        method="get"
        role="search"
        className="flex max-w-[640px] flex-col gap-1.5"
      >
        <label htmlFor="collections-q" className="text-[14px] font-bold">
          Search collections and robots
        </label>
        <div className="flex h-[54px] overflow-hidden rounded-input border-2 border-text-dark bg-card-light focus-within:[outline:2px_solid_var(--color-accent)] focus-within:[outline-offset:3px]">
          <input
            id="collections-q"
            name="q"
            type="search"
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-describedby="collections-q-hint"
            className="min-w-0 flex-1 bg-transparent px-3 text-[16px] text-text-dark placeholder:text-muted-dark focus-visible:outline-none sm:px-4"
          />
          <button
            type="submit"
            className="flex-none bg-accent px-4 text-[15px] font-bold whitespace-nowrap text-white hover:brightness-90 sm:px-[22px]"
          >
            Search robots
          </button>
        </div>
        <p id="collections-q-hint" className="text-[14px] text-muted-dark">
          The cards below narrow as you type; Search robots opens Explore.
        </p>
      </form>

      {/* Announced to screen readers as the cards narrow. */}
      <p aria-live="polite" className="sr-only">
        {searching && `${found} of ${all} collections and types match ${text}.`}
      </p>

      {searching && (
        <div className="flex flex-col gap-2">
          <p className="text-[15px]">
            <strong>
              {found} of {all}
            </strong>{" "}
            collections and types match “{text}”.{" "}
            <button
              type="button"
              onClick={() => setQuery("")}
              className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4 hover:text-link-hover"
            >
              Show all
            </button>
          </p>
          <p className="flex flex-wrap items-center gap-x-3 border border-border-light bg-card-light px-3.5 py-1 text-[15px]">
            <span>
              <strong>Robots</strong> matching “{text}”
            </span>
            <Link
              href={exploreHref}
              className="inline-flex min-h-11 items-center font-bold underline underline-offset-4 hover:text-link-hover"
            >
              See them in Explore →
            </Link>
          </p>
        </div>
      )}

      {shown.map(
        (section) =>
          section.cards.length > 0 && (
            <section key={section.id} aria-labelledby={section.id}>
              <h2 id={section.id} className="text-[22px] font-extrabold">
                {section.title}
              </h2>
              <CollectionCards cards={section.cards} label={section.title} />
            </section>
          ),
      )}
    </>
  );
}
