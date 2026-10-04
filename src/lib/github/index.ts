import { testMode } from "@/lib/test-mode";
import { fixtureReader } from "./fixtures";
import { octokitReader } from "./octokit";
import type { GitHubReader } from "./types";

export { GitHubError, type GitHubReader, type RepoInfo } from "./types";

/** The GitHub reader for this process: fixtures in test mode. */
export function githubReader(): GitHubReader {
  return testMode() ? fixtureReader() : octokitReader();
}
