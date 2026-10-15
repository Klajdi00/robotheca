import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import vm from "node:vm";
import { build } from "esbuild";
import { describe, expect, it } from "vitest";
import { exampleYaml, root } from "./helpers";

// The same module must run on the server, in the browser and in the CLI.

describe("browser", () => {
  // esbuild bundles: over 5 s when the whole unit run shares the CPU (2026-10-15).
  it(
    "bundles for the browser and runs without any Node.js API",
    { timeout: 20_000 },
    async () => {
      const result = await build({
        stdin: {
          contents: `
          import { parseRobotYaml, generateRobotYaml } from "./src/lib/robot-yaml";
          import { classifyRobotLicenses } from "./src/lib/licenses";
          globalThis.run = (source) => {
            const parsed = parseRobotYaml(source);
            if (!parsed.ok) return { errors: parsed.errors };
            return {
              name: parsed.robot.name,
              commercialUse: classifyRobotLicenses(parsed.robot.license).commercialUse,
              yaml: generateRobotYaml(parsed.robot),
            };
          };`,
          resolveDir: root,
          loader: "ts",
        },
        bundle: true,
        platform: "browser", // Node built-ins cannot be resolved here
        format: "iife",
        write: false,
        logLevel: "silent",
      });

      // A sandbox with browser globals only: no process, Buffer, require or fs.
      const sandbox: Record<string, unknown> = { TextEncoder, URL, console };
      vm.createContext(sandbox);
      vm.runInContext(result.outputFiles[0].text, sandbox);
      const run = sandbox.run as (source: string) => Record<string, unknown>;

      const output = run(exampleYaml);
      expect(output).toMatchObject({
        name: "Desk Arm 01",
        commercialUse: "YES",
      });
      expect(output.yaml).toContain('format_version: "0.1"');
      expect(run("name: [").errors).toBeDefined();
    },
  );
});

describe("CLI: npm run robot:validate", () => {
  const cli = (...files: string[]) =>
    spawnSync(
      process.execPath,
      [
        path.join(root, "node_modules/tsx/dist/cli.mjs"),
        "scripts/robot-validate.ts",
        ...files,
      ],
      { cwd: root, encoding: "utf8" },
    );
  const dir = mkdtempSync(path.join(tmpdir(), "robot-validate-"));

  it("exits 0 and shows the licenses for a valid file", () => {
    const { status, stdout } = cli("spec/examples/desk-arm-01.robot.yaml");
    expect(status).toBe(0);
    expect(stdout).toContain("valid robot.yaml 0.1 (Desk Arm 01)");
    expect(stdout).toContain("commercial use of the robot: allowed");
  });

  it("exits 1 and lists line, code and message for an invalid file", () => {
    const file = path.join(dir, "bad.yaml");
    writeFileSync(file, 'format_version: "0.1"\nname: X\ncategory: robot\n');
    const { status, stdout } = cli(file);
    expect(status).toBe(1);
    expect(stdout).toMatch(/line 3\s+invalid_value\s+category must be one of/);
  });

  it("refuses oversized files without reading them", () => {
    const file = path.join(dir, "big.yaml");
    writeFileSync(file, "#".repeat(70_000));
    const { status, stdout } = cli(file);
    expect(status).toBe(1);
    expect(stdout).toContain("too_large");
  });

  it("exits 2 without a file", () => {
    expect(cli().status).toBe(2);
  });
}, 30_000);
