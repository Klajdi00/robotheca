// Usage: npm run known:export [-- <file>]   (default: data/known-repos.txt)
// Every repository Robotheca already knows, one URL per line, sorted: its
// robots (any status), the import candidates and the software entries. The
// weekly discovery routine runs in the cloud and cannot reach the database,
// so it reads this file to leave known projects out. Run it on the server
// (the real database) after each batch and commit the file. Public
// repository addresses only: no names of people, no other data.

import { writeFile } from "node:fs/promises";
import "dotenv/config";

const normalise = (url: string) =>
  url
    .trim()
    .replace(/\.git$/, "")
    .replace(/\/+$/, "")
    .toLowerCase();

async function main() {
  const file = process.argv[2] ?? "data/known-repos.txt";
  const { prisma } = await import("../src/lib/prisma-client");
  try {
    const [robots, candidates, software] = await Promise.all([
      prisma.robot.findMany({ select: { sourceRepo: true } }),
      prisma.candidate.findMany({ select: { url: true } }),
      prisma.software.findMany({ select: { sourceUrl: true } }),
    ]);
    const urls = new Set(
      [
        ...robots.map((r) => r.sourceRepo),
        ...candidates.map((c) => c.url),
        ...software.map((s) => s.sourceUrl),
      ]
        .filter((u) => /^https:\/\//.test(u))
        .map(normalise),
    );
    const lines = [...urls].sort();
    await writeFile(
      file,
      `# Repositories Robotheca already knows (npm run known:export, ${new Date().toISOString().slice(0, 10)}).\n` +
        lines.join("\n") +
        "\n",
    );
    console.log(`${lines.length} repositories written to ${file}.`);
    return 0;
  } finally {
    await prisma.$disconnect();
  }
}

main().then(
  (code) => process.exit(code),
  (e) => {
    console.error(e);
    process.exit(1);
  },
);
