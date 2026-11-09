// "Suggest a correction" (track A, B12, the owner's yes of 2026-11-08):
// the details a signed-in person can suggest a new value for, which an
// admin can apply in one click. Licences, files, photos and guides are
// never among them: those stay "Report outdated info", read by a person.
// Pure: the card, the form and tests read it.

/**
 * Open since the owner's yes to the /privacy lines (B12, 2026-11-08;
 * /privacy#suggestions). False hides the links and the form again;
 * SUGGESTIONS_PREVIEW=1 then shows them on a local preview.
 */
export const SUGGESTIONS_OPEN = true;

export function suggestionsShown(): boolean {
  return SUGGESTIONS_OPEN || process.env.SUGGESTIONS_PREVIEW === "1";
}

export const SUGGESTION_FIELDS = [
  { value: "cost", label: "Total cost" },
  { value: "tools", label: "Tools" },
  { value: "level", label: "Level" },
  { value: "time", label: "Time" },
] as const;

export type SuggestionField = (typeof SUGGESTION_FIELDS)[number]["value"];

export function isSuggestionField(value: string): value is SuggestionField {
  return SUGGESTION_FIELDS.some((f) => f.value === value);
}

export function fieldLabel(field: string): string {
  return SUGGESTION_FIELDS.find((f) => f.value === field)?.label ?? field;
}

/** The form's address for one detail of a robot. */
export const suggestPath = (slug: string, field?: SuggestionField) =>
  `/robots/${slug}/suggest${field ? `?field=${field}` : ""}`;
