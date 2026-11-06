// Layouts step 4, part 2: for each entry of the fill order, the creator's
// own code blocks that look like install or start commands, from the
// README and install docs at the pinned commit, with their heading and
// lines, for a person to choose from. Read through the GitHub reader (as
// RobothecaBot, text only, never run). Writes a Markdown report and a JSON.
// Usage: npx tsx scripts/use-it-candidates.ts <order.json> <from> <to> <out-dir>
// (order.json: [{ slug, name, sourceUrl, sourceRef, platform }], docs/use-it/README.md)
import "dotenv/config";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { octokitReader } from "../src/lib/github/octokit";

type Entry = {
  slug: string;
  name: string;
  sourceUrl: string;
  sourceRef: string | null;
  platform: string;
};
// LeRobot: the v0.7.0 release (tag v0.7.0, the owner, 2026-11-06).
const PINNED: Record<string, string> = {
  lerobot: "410c095eacc0011d998a73383eb94abed2715af0",
};

const DOC =
  /(^|\/)(readme\.md|install(ation)?(\.\w+)?\.mdx?|getting[_-]?started\.mdx?|quick[_-]?start\.mdx?|setup\.mdx?|build(ing)?\.mdx?)$/i;
const CMD =
  /^\s*(\$\s*)?(sudo\s+)?(pip3?|python3?\s+-m\s+pip|uv|conda|mamba|pixi|git\s+clone|npm|npx|yarn|pnpm|cargo|go\s+install|apt(-get)?|brew|docker|colcon|rosdep|vcs|cmake|make|west|pio|platformio|arduino-cli|curl|wget|source|cd|mkdir|bash|sh|\.\/|nix|choco|winget)\b/;
const HEAD =
  /install|setup|set up|getting started|quick ?start|build|usage|from source|pypi/i;

function blocks(text: string) {
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  const out: Array<{
    heading: string;
    lang: string;
    code: string;
    from: number;
    to: number;
  }> = [];
  let heading = "";
  for (let i = 0; i < lines.length; i++) {
    const h = /^\s{0,3}#{1,6}\s+(.*)$/.exec(lines[i]);
    if (h) heading = h[1].replace(/[#*`_]/g, "").trim();
    const fence = /^(\s*)(```|~~~)\s*([\w+-]*)/.exec(lines[i]);
    if (!fence) continue;
    const mark = fence[2];
    const start = i + 1;
    let j = start;
    while (j < lines.length && !lines[j].trimStart().startsWith(mark)) j++;
    const code = lines.slice(start, j);
    i = j;
    if (code.length === 0 || code.length > 25) continue;
    const firstCmd = code.find((l) => l.trim());
    if (!firstCmd) continue;
    if (
      CMD.test(firstCmd) ||
      (HEAD.test(heading) &&
        /^(bash|sh|shell|console|zsh|powershell|cmd|)$/i.test(fence[3]))
    ) {
      out.push({
        heading,
        lang: fence[3],
        code: code.join("\n"),
        from: start + 1,
        to: j,
      });
    }
  }
  return out;
}

async function main() {
  const [orderFile, fromArg, toArg, outDir] = process.argv.slice(2);
  const order = JSON.parse(readFileSync(orderFile, "utf8")) as Entry[];
  const reader = octokitReader();
  const report: string[] = [];
  const all: unknown[] = [];
  for (const e of order.slice(Number(fromArg), Number(toArg))) {
    const m = /^https:\/\/github\.com\/([^/]+)\/([^/]+)$/.exec(e.sourceUrl);
    const commit = PINNED[e.slug] ?? e.sourceRef;
    report.push(`\n## ${e.slug} (${e.name})`);
    if (!m || !commit) {
      report.push("Not on GitHub or no pinned commit: left out.");
      continue;
    }
    let files: string[] = [];
    try {
      const tree = await reader.tree(m[1], m[2], commit);
      files = [...tree.keys()]
        .filter(
          (p) =>
            DOC.test(p) &&
            !/(^|\/)(node_modules|third_party|vendor|test|tests|examples?)\//i.test(
              p,
            ),
        )
        .sort(
          (a, b) =>
            a.split("/").length - b.split("/").length || a.localeCompare(b),
        )
        .slice(0, 6);
    } catch (err) {
      report.push(`Tree not read: ${(err as Error).message}`);
      continue;
    }
    report.push(`Commit ${commit}; files read: ${files.join(", ") || "none"}`);
    let n = 0;
    for (const file of files) {
      let text = "";
      try {
        text = new TextDecoder().decode(
          await reader.file(m[1], m[2], commit, file, 1024 * 1024),
        );
      } catch {
        continue;
      }
      for (const b of blocks(text)) {
        n++;
        const url = `https://github.com/${m[1]}/${m[2]}/blob/${commit}/${file}`;
        all.push({ slug: e.slug, n, file, url, ...b });
        report.push(
          `\n[${n}] ${file} L${b.from}-${b.to} · under "${b.heading}" · ${b.lang || "no language"}\n\`\`\`\n${b.code}\n\`\`\``,
        );
      }
    }
    if (n === 0) report.push("No install-like code block found.");
  }
  writeFileSync(
    path.join(outDir, `candidates-${fromArg}-${toArg}.md`),
    report.join("\n"),
  );
  writeFileSync(
    path.join(outDir, `candidates-${fromArg}-${toArg}.json`),
    JSON.stringify(all, null, 1),
  );
  console.log(`${all.length} candidate blocks`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
