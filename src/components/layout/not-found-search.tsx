"use client";

import { useSyncExternalStore } from "react";
import { SiteSearchForm } from "@/components/search/site-search-form";
import { wordsFromPath } from "@/lib/search/words-from-path";

const noChange = () => () => {};

/**
 * The site search, started with the words of the address not found. Read
 * in the browser only: the 404 page is one ready copy for every address,
 * so the server cannot know it (empty there, filled once the page runs).
 */
export function NotFoundSearch() {
  const words = useSyncExternalStore(
    noChange,
    () => wordsFromPath(window.location.pathname),
    () => "",
  );
  // A new key when the words arrive: the box shows them.
  return <SiteSearchForm key={words} id="not-found-q" defaultValue={words} />;
}
