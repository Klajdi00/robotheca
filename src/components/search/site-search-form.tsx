import { Icon } from "@/components/ui/icon";

// The search across robots, software and AI models (the owner, 2026-10-16):
// on the home page and on /search, which shows the results by kind.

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
      className="flex max-w-[640px] rounded-[10px] border border-border-strong bg-card-light p-1.5 focus-within:glow-accent"
    >
      <label htmlFor={id} className="sr-only">
        {SITE_SEARCH_LABEL}
      </label>
      <div className="flex min-w-0 flex-1 items-center gap-2.5 px-2.5 text-muted-dark">
        <Icon name="search" />
        <input
          id={id}
          name="q"
          type="search"
          defaultValue={defaultValue}
          autoFocus={autoFocus}
          placeholder="Robots, software, AI models…"
          className="h-12 min-w-0 flex-1 bg-transparent text-[16px] text-text-dark placeholder:text-muted-dark focus-visible:outline-offset-4"
        />
      </div>
      <button
        type="submit"
        className="h-12 flex-none rounded-button bg-accent px-5 text-[16px] font-bold text-white hover:brightness-110 sm:px-7"
      >
        Search
      </button>
    </form>
  );
}
