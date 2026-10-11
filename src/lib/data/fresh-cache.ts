// A value kept in this process between requests, loaded again only when its
// version changes (2026-10-11: the robot list was read and worked out again
// on every page view, 0.3–1 s). The version is a cheap database read, so a
// change made by another process (the worker publishing a robot) is seen on
// the next request; `maxAgeMs` bounds how stale it can get if a change does
// not move the version (an edit by hand in SQL).

export interface FreshCache<T> {
  get(): Promise<T>;
  /** Forget the value: the next get() loads it again. */
  clear(): void;
}

export function freshCache<T>(options: {
  version: () => Promise<string>;
  load: () => Promise<T>;
  maxAgeMs: number;
  now?: () => number;
}): FreshCache<T> {
  const now = options.now ?? Date.now;
  let kept: { version: string; at: number; value: Promise<T> } | null = null;
  return {
    async get() {
      const version = await options.version();
      if (
        kept &&
        kept.version === version &&
        now() - kept.at < options.maxAgeMs
      ) {
        return kept.value;
      }
      const value = options.load();
      kept = { version, at: now(), value };
      // A failed load is not kept: the next request tries again.
      value.catch(() => {
        if (kept?.value === value) kept = null;
      });
      return value;
    },
    clear() {
      kept = null;
    },
  };
}
