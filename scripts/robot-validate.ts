// Usage: npm run robot:validate <file> [more files…]
// Exit code: 0 when every file is valid, 1 when one is not, 2 on usage errors.

import { readFile, stat } from "node:fs/promises";
import { classifyRobotLicenses } from "../src/lib/licenses";
import { MAX_BYTES, parseRobotYaml } from "../src/lib/robot-yaml";

const USE_LABEL = { YES: "allowed", NO: "not allowed", UNKNOWN: "unknown" };

async function check(file: string): Promise<boolean> {
  let size: number;
  try {
    size = (await stat(file)).size;
  } catch {
    console.error(`${file}: cannot read this file.`);
    return false;
  }
  // Refuse to even read oversized files.
  if (size > MAX_BYTES) {
    console.log(
      `${file}: too_large  The file is ${size} bytes; the limit is ${MAX_BYTES}.`,
    );
    return false;
  }

  const result = parseRobotYaml(await readFile(file, "utf8"));
  if (!result.ok) {
    const count = result.errors.length;
    console.log(`${file}: ${count} ${count === 1 ? "error" : "errors"}`);
    for (const e of result.errors) {
      const where = e.line ? `line ${e.line}` : "";
      console.log(`  ${where.padEnd(9)} ${e.code.padEnd(20)} ${e.message}`);
    }
    return false;
  }

  const { name, license } = result.robot;
  const licenses = classifyRobotLicenses(license);
  console.log(`${file}: valid robot.yaml 0.1 (${name})`);
  for (const kind of ["hardware", "software"] as const) {
    const c = licenses[kind];
    const shown = c.expression ?? c.input;
    console.log(
      `  ${kind} license: ${shown}  commercial use: ${USE_LABEL[c.commercialUse]} (${c.reason})`,
    );
  }
  console.log(
    `  commercial use of the robot: ${USE_LABEL[licenses.commercialUse]}`,
  );
  return true;
}

async function main() {
  const files = process.argv.slice(2);
  if (files.length === 0) {
    console.error("Usage: npm run robot:validate <robot.yaml> [more files…]");
    return 2;
  }
  let allValid = true;
  for (const file of files) {
    if (!(await check(file))) allValid = false;
  }
  return allValid ? 0 : 1;
}

main().then((code) => process.exit(code));
