// Test mode (ROBOTHECA_TEST_MODE=1), for browser tests only: GitHub and the
// LLM are replaced by fixtures, and every page shows a "Test mode" banner so
// it can never go unnoticed. Never set it on a real deployment.

export function testMode(): boolean {
  return process.env.ROBOTHECA_TEST_MODE === "1";
}

/**
 * IMPORT_ANY_OWNER=1: every signed-in user counts as a repository owner, for
 * local tests on repositories you do not own. Refused in production.
 */
export function importAnyOwner(): boolean {
  if (process.env.IMPORT_ANY_OWNER !== "1") return false;
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "IMPORT_ANY_OWNER=1 is for local tests only and is refused in production.",
    );
  }
  return true;
}
