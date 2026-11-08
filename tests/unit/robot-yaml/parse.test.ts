import { describe, expect, it } from "vitest";
import {
  MAX_ALIAS_COUNT,
  MAX_BYTES,
  MAX_DEPTH,
  MAX_ERRORS,
  parseRobotYaml,
} from "@/lib/robot-yaml";
import { errorsOf, expectError, minimal } from "./helpers";

describe("robot.yaml is untrusted input", () => {
  describe("size limit", () => {
    const padTo = (bytes: number) =>
      minimal + "#".repeat(bytes - new TextEncoder().encode(minimal).length);

    it(`accepts a file of exactly ${MAX_BYTES} bytes`, () => {
      expect(parseRobotYaml(padTo(MAX_BYTES)).ok).toBe(true);
    });

    it("rejects one byte more", () => {
      const e = expectError(padTo(MAX_BYTES + 1), "too_large", "");
      expect(e.params.limit).toBe(MAX_BYTES);
      expect(e.message).toBe(
        "The file is too large. robotheca.yaml files must be at most 64 KB.",
      );
    });

    it("measures UTF-8 bytes, not characters", () => {
      // 40,000 characters but 120,000 bytes.
      const source = minimal + `# ${"机".repeat(40_000)}\n`;
      expect(source.length).toBeLessThan(MAX_BYTES);
      expectError(source, "too_large");
    });
  });

  it("rejects duplicate keys, with the key and line", () => {
    const e = expectError(minimal + "name: Other Bot\n", "duplicate_key", "");
    expect(e.params.key).toBe("name");
    expect(e.line).toBe(11);
    expect(e.message).toBe('The field "name" appears more than once.');
  });

  it("rejects duplicate keys in nested mappings", () => {
    expectError(minimal + "specs:\n  dof: 6\n  dof: 7\n", "duplicate_key");
  });

  it("stops alias expansion bombs (billion laughs)", () => {
    const bomb = [
      'a: &a ["lol","lol","lol","lol","lol","lol","lol","lol","lol"]',
      "b: &b [*a,*a,*a,*a,*a,*a,*a,*a,*a]",
      "c: &c [*b,*b,*b,*b,*b,*b,*b,*b,*b]",
      "d: &d [*c,*c,*c,*c,*c,*c,*c,*c,*c]",
      "e: &e [*d,*d,*d,*d,*d,*d,*d,*d,*d]",
    ].join("\n");
    const e = expectError(bomb, "too_many_aliases", "");
    expect(e.params.limit).toBe(MAX_ALIAS_COUNT);
  });

  it("still allows a few plain aliases", () => {
    const source =
      minimal +
      "tools: &tools [3D printer]\nspecs:\n  printer: &p yes\n  backup: *p\n";
    expect(parseRobotYaml(source).ok).toBe(true);
  });

  it("does not apply YAML merge keys (<<)", () => {
    const source = minimal + "specs: &s {dof: 6}\nsoftware:\n  <<: *s\n";
    expectError(source, "unknown_field", 'software["<<"]');
  });

  // Heavy: up to 5 s when the whole unit run shares the CPU (2026-10-15).
  it("rejects deep nesting without crashing", { timeout: 20_000 }, () => {
    const source =
      minimal +
      "specs:\n  x: " +
      "[".repeat(20_000) +
      "]".repeat(20_000) +
      "\n";
    // Same answer on every run, whatever stack space is left.
    for (let run = 0; run < 5; run++) {
      expect(errorsOf(source).map((e) => e.code)).toEqual(["too_deep"]);
    }
  });

  it(`allows ${MAX_DEPTH} levels of nesting and rejects ${MAX_DEPTH + 1}`, () => {
    // The top-level mapping and specs use 2 levels.
    const nested = (levels: number) =>
      minimal +
      "specs:\n  x: " +
      "[".repeat(levels) +
      "]".repeat(levels) +
      "\n";
    // Within the limit the depth rule passes; the schema then rejects the list.
    expect(errorsOf(nested(MAX_DEPTH - 2)).map((e) => e.code)).toEqual([
      "wrong_type",
    ]);
    const e = expectError(nested(MAX_DEPTH - 1), "too_deep", "");
    expect(e.params.limit).toBe(MAX_DEPTH);
    expect(e.line).toBe(12);
  });

  it("rejects files with several YAML documents", () => {
    const e = expectError(
      minimal + "---\nname: Second\n",
      "multiple_documents",
      "",
    );
    expect(e.line).toBe(11);
  });

  it.each([
    ["!!binary", "photo: !!binary aGVsbG8="],
    ["!!python/object", "x: !!python/object:os.system ls"],
    ["!!set", "tools: !!set {a, b}"],
    ["custom", "name2: !robot x"],
  ])("rejects the %s tag", (_, line) => {
    const errors = errorsOf(minimal + line + "\n");
    expect(errors.map((e) => e.code)).toEqual(["unsupported_tag"]);
    expect(errors[0].line).toBe(11);
  });

  it("accepts the standard tags", () => {
    expect(
      parseRobotYaml(minimal + "specs:\n  dof: !!int 6\n  id: !!str 007\n").ok,
    ).toBe(true);
  });

  it.each([
    ["an empty file", ""],
    ["only comments", "# nothing here\n"],
    ["an empty document", "---\n"],
  ])("rejects %s", (_, source) => {
    expectError(source, "empty", "");
  });

  it.each([
    ["a list", "- name: x\n"],
    ["a single value", "hello\n"],
  ])("rejects %s at the top", (_, source) => {
    expectError(source, "not_a_mapping", "");
  });

  it("reports YAML syntax errors with their line", () => {
    const errors = errorsOf(minimal + "tools: [a, b\nspecs: {\n");
    expect(errors[0].code).toBe("yaml_syntax");
    expect(errors[0].line).toBeGreaterThanOrEqual(11);
    expect(errors[0].message).toMatch(/^This is not valid YAML: /);
  });

  it(`reports at most ${MAX_ERRORS} errors`, () => {
    const fields = Array.from({ length: 200 }, (_, i) => `extra_${i}: 1`).join(
      "\n",
    );
    expect(errorsOf(minimal + fields + "\n")).toHaveLength(MAX_ERRORS);
  });

  it("every error has a message without placeholders", () => {
    const errors = errorsOf(
      'format_version: 1\nname: ""\nsummary: 3\ncategory: x\ndifficulty: y\nlicense: {}\nsource: {repository: nope}\ntested: {date: soon}\nfiles: {urdf: ../x}\nzzz: 1\n',
    );
    expect(errors.length).toBeGreaterThan(8);
    for (const e of errors) {
      expect(e.message).not.toMatch(/undefined|\[object/);
      expect(e.code).toMatch(/^[a-z_]+$/);
    }
  });
});
