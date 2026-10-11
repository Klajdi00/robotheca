// The lock that keeps tests away from the development database (2026-10-11):
// database tests, browser tests and the app in test mode only ever run
// against a database whose name contains "test".

/** The database name in a PostgreSQL connection URL ("" when unreadable). */
export function databaseName(url: string | undefined): string {
  if (!url) return "";
  try {
    return decodeURIComponent(new URL(url).pathname.replace(/^\//, ""));
  } catch {
    return "";
  }
}

/** Returns the URL, or throws when its database is not a test database. */
export function requireTestDatabase(
  url: string | undefined,
  who: string,
): string {
  const name = databaseName(url);
  if (!url || !name.toLowerCase().includes("test")) {
    throw new Error(
      `${who} refused to run: the database "${name || "(none)"}" is not a ` +
        `test database (its name must contain "test").`,
    );
  }
  return url;
}
