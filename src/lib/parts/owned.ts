// The parts and tools someone owns, as the browser stores them and as the
// account saves them. Everything from outside (browser storage, a form) goes
// through readOwned(): unknown fields dropped, keys recomputed, limits held.

import type { Owned, OwnedPart } from "./match";
import { partKey } from "./model-number";
import { isToolId } from "./tools";

export const MAX_OWNED_PARTS = 200;
export const MAX_QUANTITY = 9999;
const MAX_LABEL = 64;

export const EMPTY_OWNED: Owned = { parts: [], tools: [] };

/** A valid list from untrusted input; null if it isn't one at all. */
export function readOwned(value: unknown): Owned | null {
  if (typeof value !== "object" || value === null) return null;
  const { parts, tools } = value as { parts?: unknown; tools?: unknown };
  if (!Array.isArray(parts) || !Array.isArray(tools)) return null;
  const byKey = new Map<string, OwnedPart>();
  for (const part of parts) {
    if (typeof part !== "object" || part === null) continue;
    const { label, quantity } = part as { label?: unknown; quantity?: unknown };
    if (typeof label !== "string") continue;
    const shown = label.trim();
    if (!shown || shown.length > MAX_LABEL) continue;
    if (
      typeof quantity !== "number" ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > MAX_QUANTITY
    ) {
      continue;
    }
    const key = partKey(shown);
    if (!key) continue;
    byKey.set(key, { key, label: shown, quantity });
    if (byKey.size >= MAX_OWNED_PARTS) break;
  }
  return {
    parts: [...byKey.values()],
    tools: [
      ...new Set(tools.filter((t): t is string => typeof t === "string")),
    ].filter(isToolId),
  };
}

export function isEmpty(owned: Owned): boolean {
  return owned.parts.length === 0 && owned.tools.length === 0;
}
