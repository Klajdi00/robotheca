import type { GitHubReader } from "@/lib/github";
import { repoSourceFrom } from "@/lib/import/analyse";
import type { RepoSource } from "@/lib/ingest/check";
import type { CommercialUse } from "@/lib/licenses";
import { MAX_FILE_BYTES } from "@/lib/model/plan";
import type { RepoTree } from "@/lib/robots/executables";
import type { GitHubRepo } from "@/lib/robots/from-yaml";
import type { RequestHandler } from "./sandbox";

// What the parent does for a child: GitHub reads only, with our limits, and
// the preview policy from the database. The child's arguments are checked:
// it handles untrusted files, so we do not trust what it asks either.

/** Never more than this per file, whatever the child asks. */
export const MAX_CHILD_DOWNLOAD = MAX_FILE_BYTES;

export interface PreviewPolicy {
  commercialUseOverride: CommercialUse | null;
  previewOptOut: boolean;
}

const str = (v: unknown, what: string): string => {
  if (typeof v !== "string" || v.length === 0 || v.length > 1000) {
    throw new Error(`Bad ${what}`);
  }
  return v;
};
const bytes = (v: unknown): number => {
  const n = v === undefined ? 2 * 1024 * 1024 : Number(v);
  if (!Number.isFinite(n) || n <= 0) throw new Error("Bad size limit");
  return Math.min(n, MAX_CHILD_DOWNLOAD);
};
const repoArg = (v: unknown): GitHubRepo => {
  const r = v as Partial<GitHubRepo> | null;
  return {
    owner: str(r?.owner, "owner"),
    repo: str(r?.repo, "repository"),
    url: str(r?.url, "URL"),
  };
};

export interface TreeEntries {
  entries: Array<{ path: string; size: number; mode: string }>;
}

export const treeEntries = (tree: RepoTree): TreeEntries => ({
  entries: [...tree].map(([path, size]) => ({
    path,
    size,
    mode: tree.executable?.has(path) ? "100755" : "100644",
  })),
});

export function sourceHandler(
  source: RepoSource,
  policy: (slug: string) => Promise<PreviewPolicy> = async () => ({
    commercialUseOverride: null,
    previewOptOut: false,
  }),
): RequestHandler {
  return async (method, args) => {
    switch (method) {
      case "source.tree":
        return treeEntries(
          await source.tree(repoArg(args[0]), str(args[1], "commit")),
        );
      case "source.file":
        return source.file(
          repoArg(args[0]),
          str(args[1], "commit"),
          str(args[2], "path"),
          bytes(args[3]),
        );
      case "policy":
        return policy(str(args[0], "slug"));
      default:
        throw new Error(`Unknown request ${method}`);
    }
  };
}

export function readerHandler(
  reader: GitHubReader,
  policy?: (slug: string) => Promise<PreviewPolicy>,
): RequestHandler {
  const source = sourceHandler(repoSourceFrom(reader), policy);
  return async (method, args) => {
    switch (method) {
      case "reader.repo":
        return reader.repo(str(args[0], "owner"), str(args[1], "repository"));
      case "reader.commit":
        return reader.commit(
          str(args[0], "owner"),
          str(args[1], "repository"),
          str(args[2], "ref"),
        );
      case "reader.tree":
        return treeEntries(
          await reader.tree(
            str(args[0], "owner"),
            str(args[1], "repository"),
            str(args[2], "commit"),
          ),
        );
      case "reader.file":
        return reader.file(
          str(args[0], "owner"),
          str(args[1], "repository"),
          str(args[2], "commit"),
          str(args[3], "path"),
          bytes(args[4]),
        );
      default:
        return source(method, args);
    }
  };
}
