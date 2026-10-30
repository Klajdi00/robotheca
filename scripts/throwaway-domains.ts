// Usage: npm run mail:throwaway
// Reads the open list of throwaway email domains
// (github.com/disposable-email-domains/disposable-email-domains, CC0 1.0)
// at its latest commit and writes src/lib/mail/throwaway-domains.json,
// which the sign-in form refuses (docs/SIGNUP_SPAM.md, the owner's yes of
// 2026-10-30). Refreshed by hand about once a month; read through GitHub's
// API with GITHUB_TOKEN, nothing from the repository runs.

import "dotenv/config";
import { writeFile } from "node:fs/promises";
import path from "node:path";

const REPO = "disposable-email-domains/disposable-email-domains";
const LIST = "disposable_email_blocklist.conf";
const OUT = path.join(process.cwd(), "src/lib/mail/throwaway-domains.json");

async function github(url: string, accept: string): Promise<Response> {
  const token = process.env.GITHUB_TOKEN;
  const res = await fetch(`https://api.github.com/${url}`, {
    headers: {
      accept,
      "user-agent": "RobothecaBot/1.0",
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) throw new Error(`GitHub ${url}: HTTP ${res.status}`);
  return res;
}

async function main() {
  const repo = (await (
    await github(`repos/${REPO}`, "application/vnd.github+json")
  ).json()) as { default_branch: string; archived: boolean };
  const commit = (await (
    await github(
      `repos/${REPO}/commits/${repo.default_branch}`,
      "application/vnd.github+json",
    )
  ).json()) as { sha: string; commit: { committer: { date: string } } };
  // The licence is read from its file at that commit, never from a badge.
  const licence = await (
    await github(
      `repos/${REPO}/contents/LICENSE.txt?ref=${commit.sha}`,
      "application/vnd.github.raw+json",
    )
  ).text();
  if (!/CC0 1\.0 Universal/.test(licence)) {
    throw new Error("LICENSE.txt no longer reads CC0 1.0: check it by hand");
  }
  const text = await (
    await github(
      `repos/${REPO}/contents/${LIST}?ref=${commit.sha}`,
      "application/vnd.github.raw+json",
    )
  ).text();
  const domains = [
    ...new Set(
      text
        .split("\n")
        .map((line) => line.trim().toLowerCase())
        .filter((line) => line && !line.startsWith("#"))
        .filter((line) => /^[a-z0-9.-]+\.[a-z0-9-]{2,}$/.test(line)),
    ),
  ].sort();
  if (domains.length < 1000) {
    throw new Error(`Only ${domains.length} domains read: check the list`);
  }
  await writeFile(
    OUT,
    `${JSON.stringify(
      {
        source: `https://github.com/${REPO}/blob/${commit.sha}/${LIST}`,
        licence: "CC0-1.0 (LICENSE.txt at the same commit)",
        commitDate: commit.commit.committer.date,
        read: new Date().toISOString().slice(0, 10),
        archived: repo.archived,
        domains,
      },
      null,
      2,
    )}\n`,
  );
  console.log(
    `${domains.length} domains from ${REPO}@${commit.sha.slice(0, 7)} (${commit.commit.committer.date}) written to ${path.relative(process.cwd(), OUT)}`,
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
