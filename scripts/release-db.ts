// Usage: npm run release:db
// The release copy (public beta step 8): what the production database starts
// from. Copies DATABASE_URL's database (the development one, only read) into
// a temporary database in the same PostgreSQL container, removes local test
// data from the copy (src/lib/release.ts), runs the data check on it, and
// writes release/robotheca-<date>.dump for the server (deploy/README.md).
// The temporary database is removed at the end.
//
// RELEASE_CONTAINER  the PostgreSQL container (default robotheca-db)

import { spawn, spawnSync } from "node:child_process";
import { createWriteStream, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import "dotenv/config";

const container = process.env.RELEASE_CONTAINER || "robotheca-db";

function docker(args: string[], input?: string) {
  const r = spawnSync("docker", ["exec", "-i", container, ...args], {
    input,
    encoding: "utf8",
  });
  if (r.status !== 0) {
    throw new Error(`docker exec ${args[0]} failed: ${r.stderr || r.stdout}`);
  }
  return r.stdout;
}

async function main() {
  const source = process.env.DATABASE_URL;
  if (!source) throw new Error("DATABASE_URL is not set.");
  const url = new URL(source);
  const user = decodeURIComponent(url.username);
  const name = decodeURIComponent(url.pathname.slice(1));
  const temp = `${name}_release_tmp`;
  const tempUrl = new URL(source);
  tempUrl.pathname = `/${temp}`;

  // A copy left by an unfinished run of this script is replaced.
  docker(["dropdb", "-U", user, "--if-exists", temp]);
  docker(["createdb", "-U", user, temp]);
  try {
    console.log(`Copying ${name} into ${temp}…`);
    docker([
      "sh",
      "-c",
      `pg_dump -U "${user}" -Fc "${name}" | pg_restore -U "${user}" --no-owner -d "${temp}"`,
    ]);

    const { createPrismaClient } = await import("../src/lib/prisma-client");
    const { cleanForRelease } = await import("../src/lib/release");
    const db = createPrismaClient(tempUrl.toString());
    try {
      const removed = await cleanForRelease(db, {
        adminGithubIds: (process.env.ADMIN_GITHUB_IDS ?? "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      });
      const published = await db.robot.count({
        where: { status: "PUBLISHED" },
      });
      console.log("Removed from the copy:", removed);
      console.log(`Published robots in the copy: ${published}`);
    } finally {
      await db.$disconnect();
    }

    // tsx run directly by Node: no shell, on every system.
    const tsx = createRequire(import.meta.url).resolve("tsx/cli");
    const check = spawnSync(process.execPath, [tsx, "scripts/data-check.ts"], {
      env: { ...process.env, DATABASE_URL: tempUrl.toString() },
      encoding: "utf8",
    });
    process.stdout.write(check.stdout);
    if (check.status !== 0) {
      process.stderr.write(check.stderr);
      throw new Error("The data check failed on the copy: no dump written.");
    }

    const stamp = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, "");
    mkdirSync("release", { recursive: true });
    const file = path.join("release", `robotheca-${stamp}.dump`);
    await new Promise<void>((resolve, reject) => {
      const dump = spawn("docker", [
        "exec",
        container,
        "pg_dump",
        "-U",
        user,
        "-Fc",
        temp,
      ]);
      dump.stdout.pipe(createWriteStream(file));
      let err = "";
      dump.stderr.on("data", (d) => (err += d));
      dump.on("close", (code) =>
        code === 0 ? resolve() : reject(new Error(`pg_dump failed: ${err}`)),
      );
    });
    console.log(`Written: ${file} (load it on the server: deploy/README.md).`);
  } finally {
    docker(["dropdb", "-U", user, "--if-exists", temp]);
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
