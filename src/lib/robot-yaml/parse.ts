import {
  type Document,
  isAlias,
  isMap,
  isNode,
  isPair,
  isScalar,
  isSeq,
  LineCounter,
  parseAllDocuments,
  visit,
} from "yaml";
import { makeError } from "./errors";
import { MAX_ALIAS_COUNT, MAX_BYTES, MAX_DEPTH, MAX_ERRORS } from "./limits";
import type { RobotYaml, RobotYamlError, RobotYamlResult } from "./types";
import { type LocatedError, validateLocated } from "./validate";

// Plain YAML 1.2 core types only. Anything else (!!binary, !!python/…,
// custom !tags) is rejected rather than guessed.
const ALLOWED_TAGS = new Set(
  ["str", "int", "float", "bool", "null", "map", "seq"].map(
    (t) => `tag:yaml.org,2002:${t}`,
  ),
);

/** UTF-8 byte length, stopping early once past `limit`. */
function utf8Length(text: string, limit: number) {
  let bytes = 0;
  for (let i = 0; i < text.length && bytes <= limit; i++) {
    const code = text.charCodeAt(i);
    if (code < 0x80) bytes += 1;
    else if (code < 0x800) bytes += 2;
    else if (code >= 0xd800 && code <= 0xdbff) {
      bytes += 4;
      i++;
    } else bytes += 3;
  }
  return bytes;
}

const fail = (errors: RobotYamlError[]): RobotYamlResult => ({
  ok: false,
  errors: errors.slice(0, MAX_ERRORS),
});

function keyText(node: unknown) {
  return isScalar(node) ? String(node.value) : String(node);
}

/** Line of the YAML node an error refers to. */
function lineOf(doc: Document, lines: LineCounter, located: LocatedError) {
  const { segments, at } = located;
  // Walk to `walk`, then (when `key` is set) point at that key in the mapping.
  let walk = segments;
  let key: string | number | undefined;
  if (at === "key") {
    walk = segments.slice(0, -1);
    key = segments.at(-1);
  } else if (at === "parent") {
    const parent = segments.slice(0, -1);
    if (parent.length === 0) return undefined; // missing at the top
    // A missing field in `license:` points at the `license:` line itself.
    const last = parent.at(-1);
    if (typeof last === "string") {
      walk = parent.slice(0, -1);
      key = last;
    } else {
      walk = parent;
    }
  }

  let node: unknown = doc.contents;
  for (const segment of walk) {
    if (isAlias(node)) node = node.resolve(doc);
    if (isMap(node)) {
      node = node.items.find(
        (pair) => keyText(pair.key) === String(segment),
      )?.value;
    } else if (isSeq(node) && typeof segment === "number") {
      node = node.items[segment];
    } else {
      node = undefined;
    }
    if (!node) break;
  }

  if (key !== undefined && isMap(node)) {
    node = node.items.find((pair) => keyText(pair.key) === String(key))?.key;
  }
  const offset = isNode(node) ? node.range?.[0] : undefined;
  return offset === undefined ? undefined : lines.linePos(offset).line;
}

/**
 * Read and validate a robot.yaml file. The source is untrusted: size, aliases,
 * nesting, duplicate keys and tags are all limited before validation.
 * Works in the browser, on the server and in the CLI.
 */
export function parseRobotYaml(source: string): RobotYamlResult {
  try {
    return parseUntrusted(source);
  } catch (e) {
    // Last line of defence: a stack overflow anywhere means "nested too deeply".
    if (e instanceof RangeError) {
      return fail([makeError("too_deep", [], { limit: MAX_DEPTH })]);
    }
    throw e;
  }
}

/** First list or mapping nested deeper than `limit`, found without recursion. */
function nodeTooDeep(root: unknown, limit: number) {
  const stack: Array<[unknown, number]> = [[root, 1]];
  while (stack.length > 0) {
    const [node, depth] = stack.pop()!;
    if (!isMap(node) && !isSeq(node)) continue;
    if (depth > limit) return node;
    for (const item of node.items) {
      if (isPair(item))
        stack.push([item.key, depth + 1], [item.value, depth + 1]);
      else stack.push([item, depth + 1]);
    }
  }
  return undefined;
}

function parseUntrusted(source: string): RobotYamlResult {
  if (source.length > MAX_BYTES || utf8Length(source, MAX_BYTES) > MAX_BYTES) {
    return fail([
      makeError("too_large", [], {
        limit: MAX_BYTES,
        limitKb: MAX_BYTES / 1024,
      }),
    ]);
  }

  const lines = new LineCounter();
  const parsed = parseAllDocuments(source, {
    lineCounter: lines,
    version: "1.2",
    uniqueKeys: true,
    merge: false,
    strict: true,
    prettyErrors: false,
  });
  const docs = Array.isArray(parsed) ? parsed : [];
  if (docs.length === 0) return fail([makeError("empty", [])]);

  const withLine = (error: RobotYamlError, offset?: number): RobotYamlError =>
    offset === undefined
      ? error
      : { ...error, line: lines.linePos(offset).line };

  if (docs.length > 1) {
    return fail([
      withLine(makeError("multiple_documents", []), docs[1].range[0]),
    ]);
  }
  const doc = docs[0];

  // The yaml library stops on a stack overflow; where that happens depends on
  // the free stack, and it can add follow-on errors. Report only "too deep".
  const exhausted = doc.errors.find((e) => e.code === "RESOURCE_EXHAUSTION");
  if (exhausted) return fail([makeError("too_deep", [], { limit: MAX_DEPTH })]);

  const syntaxErrors: RobotYamlError[] = [];
  for (const e of doc.errors) {
    if (e.code === "DUPLICATE_KEY") {
      // The error points at the start of the repeated key: read up to the ":".
      const near = source.slice(e.pos[0], e.pos[0] + 200);
      const key = (near.match(/^[^:\n]*/)?.[0] ?? "").trim().slice(0, 80);
      syntaxErrors.push(
        withLine(makeError("duplicate_key", [], { key }), e.pos[0]),
      );
    } else {
      const detail = e.message.split("\n")[0];
      const error = withLine(
        makeError("yaml_syntax", [], { detail, yamlCode: e.code }),
        e.pos[0],
      );
      // The library can report the same mistake twice on one line.
      const seen = syntaxErrors.some(
        (s) => s.line === error.line && s.message === error.message,
      );
      if (!seen) syntaxErrors.push(error);
    }
  }
  if (syntaxErrors.length > 0) return fail(syntaxErrors);

  // Deterministic depth limit, checked before anything below recurses.
  const deep = nodeTooDeep(doc.contents, MAX_DEPTH);
  if (deep) {
    return fail([
      withLine(
        makeError("too_deep", [], { limit: MAX_DEPTH }),
        deep.range?.[0],
      ),
    ]);
  }

  const tagErrors: RobotYamlError[] = [];
  visit(doc, {
    Node(_, node) {
      if (node.tag && !ALLOWED_TAGS.has(node.tag)) {
        tagErrors.push(
          withLine(
            makeError("unsupported_tag", [], { tag: node.tag }),
            node.range?.[0],
          ),
        );
      }
    },
  });
  if (tagErrors.length > 0) return fail(tagErrors);

  // A lone `---` or `~` has a null scalar as content.
  if (
    doc.contents === null ||
    (isScalar(doc.contents) && doc.contents.value === null)
  ) {
    return fail([makeError("empty", [])]);
  }
  if (!isMap(doc.contents)) {
    return fail([
      withLine(makeError("not_a_mapping", []), doc.contents.range?.[0]),
    ]);
  }

  let data: unknown;
  try {
    data = doc.toJS({ maxAliasCount: MAX_ALIAS_COUNT });
  } catch (e) {
    if (e instanceof ReferenceError && /alias/i.test(e.message)) {
      return fail([
        makeError("too_many_aliases", [], { limit: MAX_ALIAS_COUNT }),
      ]);
    }
    const detail = e instanceof Error ? e.message : String(e);
    return fail([makeError("yaml_syntax", [], { detail })]);
  }

  const located = validateLocated(data);
  if (located.length === 0) return { ok: true, robot: data as RobotYaml };

  const errors = located
    .map((l) => {
      const line = lineOf(doc, lines, l);
      return line === undefined ? l.error : { ...l.error, line };
    })
    .sort((a, b) => (a.line ?? 0) - (b.line ?? 0));
  return fail(errors);
}
