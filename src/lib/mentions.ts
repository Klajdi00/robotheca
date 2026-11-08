// Where Robotheca was mentioned (the owner, 2026-11-06, item 4b): the
// rules for what an admin adds on /admin/mentions and what the pages show.
// Names in plain text, never a logo; at most one short quote, shown only
// once the owner has recorded the yes to showing it (a person's words
// never before they agreed). Pure: no database (lib/data/mentions.ts).

export const MAX_QUOTE = 240;

export interface MentionInput {
  date: string;
  name: string;
  person: boolean;
  title: string;
  url: string;
  language: string | null;
  quote: string | null;
  quoteAllowedOn: string | null;
}

export interface MentionShown {
  id: string;
  date: Date;
  name: string;
  person: boolean;
  title: string;
  url: string;
  language: string | null;
  quote: string | null;
  quoteAllowedOn: Date | null;
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const oneLine = (value: FormDataEntryValue | null, max: number) =>
  String(value ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);

/** The admin's form, checked field by field; the reasons in plain words. */
export function readMentionForm(
  form: FormData,
):
  | { ok: true; mention: MentionInput }
  | { ok: false; errors: Partial<Record<keyof MentionInput, string>> } {
  const mention: MentionInput = {
    date: oneLine(form.get("date"), 10),
    name: oneLine(form.get("name"), 120),
    person: form.get("person") === "on",
    title: oneLine(form.get("title"), 300),
    url: oneLine(form.get("url"), 600),
    language: oneLine(form.get("language"), 40) || null,
    quote: oneLine(form.get("quote"), 2000) || null,
    quoteAllowedOn: oneLine(form.get("quoteAllowedOn"), 10) || null,
  };
  const errors: Partial<Record<keyof MentionInput, string>> = {};
  if (!DAY.test(mention.date) || Number.isNaN(Date.parse(mention.date)))
    errors.date = "The day it was published, as YYYY-MM-DD.";
  if (!mention.name || mention.name.length > 80)
    errors.name = "The outlet or the person, 1 to 80 characters.";
  if (!mention.title || mention.title.length > 200)
    errors.title = "Its own title, 1 to 200 characters.";
  try {
    const url = new URL(mention.url);
    if (url.protocol !== "https:") errors.url = "An https:// address.";
  } catch {
    errors.url = "The address of the article or the post.";
  }
  if (mention.quote && mention.quote.length > MAX_QUOTE)
    errors.quote = `One short quote: ${MAX_QUOTE} characters at most.`;
  if (mention.quoteAllowedOn && !mention.quote)
    errors.quoteAllowedOn = "There is no quote to show.";
  if (
    mention.quoteAllowedOn &&
    (!DAY.test(mention.quoteAllowedOn) ||
      Number.isNaN(Date.parse(mention.quoteAllowedOn)))
  )
    errors.quoteAllowedOn = "The day of the yes, as YYYY-MM-DD.";
  return Object.keys(errors).length > 0
    ? { ok: false, errors }
    : { ok: true, mention };
}

/** The quote a page may show: only with the recorded yes. */
export function shownQuote(m: Pick<MentionShown, "quote" | "quoteAllowedOn">) {
  return m.quote && m.quoteAllowedOn ? m.quote : null;
}

/**
 * The footer's names, in the owner's order (2026-11-08): ROS News first.
 * Any other outlet shows on /press only (Robonews, the owner's choice).
 */
export const FOOTER_NAMES = ["ROS News", "Weekly Robotics", "RoboActu"];

/** "Mentioned by ROS News, Weekly Robotics, …": the footer's names that have a mention, in its order. */
export function mentionedBy(
  mentions: Array<Pick<MentionShown, "name">>,
  footer: readonly string[] = FOOTER_NAMES,
  max = 4,
): { names: string[]; more: boolean } {
  const named = new Set(mentions.map((m) => m.name));
  const names = footer.filter((name) => named.has(name));
  return { names: names.slice(0, max), more: names.length > max };
}
