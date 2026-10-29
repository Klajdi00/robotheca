// The search across robots, software and AI models (the owner, 2026-10-16):
// on the home page and on /search, which shows the results by kind. The
// redesign's box (2026-10-29): 54px, a 2px ink frame, the blue button.

export const SITE_SEARCH_LABEL = "Search robots, software and AI models";

export function SiteSearchForm({
  id,
  defaultValue = "",
  autoFocus = false,
}: {
  id: string;
  defaultValue?: string;
  autoFocus?: boolean;
}) {
  return (
    <form
      action="/search"
      role="search"
      className="flex h-[54px] max-w-[600px] overflow-hidden rounded-input border-2 border-text-dark bg-card-light focus-within:[outline:2px_solid_var(--color-accent)] focus-within:[outline-offset:3px]"
    >
      <label htmlFor={id} className="sr-only">
        {SITE_SEARCH_LABEL}
      </label>
      <input
        id={id}
        name="q"
        type="search"
        defaultValue={defaultValue}
        autoFocus={autoFocus}
        autoComplete="off"
        // Short enough to show whole on a phone; the label says it all.
        placeholder="Robots, software, AI models…"
        // The frame shows the focus (focus-within above).
        className="min-w-0 flex-1 bg-transparent px-4 text-[16px] text-text-dark placeholder:text-muted-dark focus-visible:outline-none"
      />
      <button
        type="submit"
        className="flex-none bg-accent px-[22px] text-[15px] font-bold text-white hover:brightness-90"
      >
        Search
      </button>
    </form>
  );
}
