// Messages between the worker (parent) and a sandboxed child process.
// The child parses and converts; whenever it needs a repository file it asks
// the parent, which alone has the network and the database. Errors carry
// their code (GitHubError's "not_found", "private"…) across.

export type ToChild =
  | { type: "task"; task: string; input: unknown }
  | { type: "reply"; id: number; ok: true; value: unknown }
  | { type: "reply"; id: number; ok: false; error: string; code?: string };

export type ToParent =
  | { type: "request"; id: number; method: string; args: unknown[] }
  | { type: "done"; ok: true; value: unknown }
  | { type: "done"; ok: false; error: string; code?: string };

/** The `code` of an error, when it has a string one. */
export function codeOf(e: unknown): string | undefined {
  const code = (e as { code?: unknown } | null)?.code;
  return typeof code === "string" ? code : undefined;
}
