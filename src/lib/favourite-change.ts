// What a heart sends to /api/favourites (docs/ACCOUNTS_PLAN.md a), read
// without the database so the browser and the unit tests can use it. AI
// models are software entries (Software.kind).

export type FavouriteKind = "robot" | "software";

export const FAVOURITE_KINDS: readonly FavouriteKind[] = ["robot", "software"];

export interface FavouriteChange {
  kind: FavouriteKind;
  slug: string;
  on: boolean;
}

/** A request's { kind, slug, on }, or null when it is not one. */
export function parseFavouriteChange(body: unknown): FavouriteChange | null {
  if (!body || typeof body !== "object") return null;
  const { kind, slug, on } = body as Record<string, unknown>;
  if (!FAVOURITE_KINDS.includes(kind as FavouriteKind)) return null;
  if (typeof slug !== "string" || !/^[a-z0-9][a-z0-9-]{0,199}$/.test(slug))
    return null;
  if (typeof on !== "boolean") return null;
  return { kind: kind as FavouriteKind, slug, on };
}
