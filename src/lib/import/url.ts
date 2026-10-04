// What a visitor pastes: "owner/repo", "github.com/owner/repo",
// "https://github.com/owner/repo(.git)", or ".../tree/<branch>".
// Only github.com; anything else is refused.

export interface RepoRef {
  owner: string;
  repo: string;
  /** Branch or tag from a /tree/<ref> link; null means the default branch. */
  ref: string | null;
}

const OWNER = /^[A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}$/;
const REPO = /^[A-Za-z0-9._-]{1,100}$/;
const REF = /^[A-Za-z0-9._/-]{1,200}$/;

export function parseRepoInput(input: string): RepoRef | null {
  let text = input.trim();
  if (!text || text.length > 300) return null;
  // URL parsing would resolve "." and ".." segments into another repository.
  if (/(^|\/)\.\.?(\/|$|[?#])/.test(text)) return null;

  if (/^[A-Za-z0-9-]+\/[A-Za-z0-9._-]+$/.test(text)) {
    text = `https://github.com/${text}`;
  } else if (/^(www\.)?github\.com\//i.test(text)) {
    text = `https://${text}`;
  }

  let url: URL;
  try {
    url = new URL(text);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (!/^(www\.)?github\.com$/i.test(url.hostname)) return null;
  if (url.username || url.password || url.port) return null;

  const parts = url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
  if (parts.length < 2) return null;
  const owner = parts[0];
  const repo = parts[1].replace(/\.git$/i, "");
  if (!OWNER.test(owner) || !REPO.test(repo) || repo === "." || repo === "..") {
    return null;
  }

  let ref: string | null = null;
  if (parts.length > 2) {
    // Only /tree/<ref> is understood; a branch name with slashes is read up
    // to the end of the link.
    if (parts[2] !== "tree" || parts.length < 4) return null;
    ref = parts.slice(3).join("/");
    if (!REF.test(ref) || ref.includes("..")) return null;
  }
  return { owner, repo, ref };
}

export const repoUrl = (r: { owner: string; repo: string }) =>
  `https://github.com/${r.owner}/${r.repo}`;
