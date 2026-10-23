// Usage: npm run licenses:check -- <owner/repo or GitHub URL> [ref] [--json]
// What a repository's license files say, read the way the import reads them
// (the /check-licenses skill): the commit, every license file with the
// license its text matches, which one covers the hardware and which the
// software, folder licenses (notes only), problems, commercial use by the
// ARCHITECTURE §6 rules, and the README's lines that talk about licenses
// (untrusted text, shown for a person to compare). Read only: GitHub's API
// with GITHUB_TOKEN; nothing is stored, nothing from the repository runs.

import "dotenv/config";
import { classifyTree } from "../src/lib/import/classify";
import {
  assignLicenses,
  identifyLicenseText,
} from "../src/lib/import/licenses";
import { parseRepoInput } from "../src/lib/import/url";
import { octokitReader } from "../src/lib/github/octokit";
import { classifyRobotLicenses } from "../src/lib/licenses";

const MAX_LICENSE_BYTES = 128 * 1024;
const MAX_LICENSE_FILES = 6;
const MAX_README_BYTES = 512 * 1024;
const LICENSE_WORDS = /licen[cs]e|许可|協議|协议|ライセンス|라이선스/i;

async function main() {
  const args = process.argv.slice(2).filter((a) => a !== "--json");
  const asJson = process.argv.includes("--json");
  const input = args[0] ? parseRepoInput(args[0]) : null;
  if (!input) {
    console.error(
      "Usage: npm run licenses:check -- <owner/repo or GitHub URL> [ref] [--json]",
    );
    return 2;
  }
  const reader = octokitReader();
  const repo = await reader.repo(input.owner, input.repo);
  const owner = repo.owner.login;
  const ref = args[1] ?? input.ref ?? repo.defaultBranch;
  const sha = await reader.commit(owner, repo.name, ref);
  const tree = await reader.tree(owner, repo.name, sha);
  const decode = (bytes: Uint8Array) => new TextDecoder().decode(bytes);

  const found = classifyTree(tree);
  const files = [];
  for (const path of found.licenseFiles.slice(0, MAX_LICENSE_FILES)) {
    const text = decode(
      await reader.file(owner, repo.name, sha, path, MAX_LICENSE_BYTES),
    );
    files.push({ path, id: identifyLicenseText(text) });
  }
  const readme = found.readme
    ? decode(
        await reader.file(
          owner,
          repo.name,
          sha,
          found.readme,
          MAX_README_BYTES,
        ),
      )
    : "";
  // As the import does: the README says which root license covers the design.
  const licenses = assignLicenses(files, repo.licenseSpdx, readme);
  const hardware = licenses.hardware?.expression ?? "NONE";
  const software = licenses.software?.expression ?? "NONE";
  const { commercialUse } = classifyRobotLicenses({ hardware, software });

  const readmeLines: string[] = [];
  if (found.readme) {
    for (const line of readme.split(/\r?\n/)) {
      if (LICENSE_WORDS.test(line)) readmeLines.push(line.trim().slice(0, 200));
      if (readmeLines.length >= 10) break;
    }
  }

  const result = {
    repository: repo.url,
    ref,
    commit: sha,
    githubBadge: repo.licenseSpdx,
    licenseFiles: files,
    moreLicenseFiles: Math.max(
      0,
      found.licenseFiles.length - MAX_LICENSE_FILES,
    ),
    hardware: licenses.hardware,
    software: licenses.software,
    folderNotes: licenses.folders ?? [],
    problems: licenses.problems,
    commercialUse,
    readme: found.readme,
    readmeLicenseLines: readmeLines,
    archived: repo.archived,
    fork: repo.fork,
  };
  if (asJson) {
    console.log(JSON.stringify(result, null, 2));
    return 0;
  }
  const show = (f: { expression: string; files: string[] } | null) =>
    f ? `${f.expression} (${f.files.join(", ")})` : "NONE";
  console.log(
    [
      `${repo.url} at ${ref} (commit ${sha.slice(0, 7)})${repo.archived ? ", archived" : ""}${repo.fork ? ", a fork" : ""}`,
      `License files: ${files.length ? files.map((f) => `${f.path} = ${f.id ?? "not recognised"}`).join("; ") : "none"}` +
        (result.moreLicenseFiles
          ? ` (+${result.moreLicenseFiles} more, not read)`
          : ""),
      `Hardware: ${show(licenses.hardware)}`,
      `Software: ${show(licenses.software)}`,
      ...result.folderNotes.map(
        (f) => `Folder note: ${f.folder}/ is ${f.id} (${f.path})`,
      ),
      `Problems: ${licenses.problems.length ? licenses.problems.map((p) => p.code).join(", ") : "none"}`,
      `Commercial use: ${commercialUse}`,
      `GitHub's badge (never used as the license): ${repo.licenseSpdx ?? "none"}`,
      `README license lines (${found.readme ?? "no README"}):`,
      ...readmeLines.map((l) => `  | ${l}`),
    ].join("\n"),
  );
  return 0;
}

main().then(
  (code) => process.exit(code),
  (e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
  },
);
