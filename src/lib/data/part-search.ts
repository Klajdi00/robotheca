import { cache } from "react";
import { db } from "@/lib/db";
import { searchPartLines } from "@/lib/parts/part-search-query";

// Search inside parts lists (item 22.19), on the site's database. Read only
// when someone searches (Explore's search, its "part" filter, /search):
// never in a ready copy, never in the robot list every page loads.

/** The hits of one search, by slug, once per request. */
export const findPartHits = cache((search: string) =>
  searchPartLines(db, search),
);
