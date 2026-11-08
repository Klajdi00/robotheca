import { formatSpdx, parseSpdx } from "@/lib/licenses";
import {
  CATEGORIES,
  DIFFICULTIES,
  isSafeRepoPath,
  type RobotYaml,
} from "@/lib/robot-yaml";
import type { Analysis } from "./analyse";
import type { ChosenFiles } from "./classify";
import { type Draft, hasNoLicense } from "./draft";
import type { ImportKind } from "./rights";

// The robot card form (step 3): read the submitted values into the draft,
// with field errors. Values the user changes stop being "Please check".

export interface CardInput {
  name: string;
  summary: string;
  category: string;
  difficulty: string;
  hardware_license: string;
  software_license: string;
  build_time_hours: string;
  print_time_hours: string;
  tools: string;
  cost_amount: string;
  cost_currency: string;
  urdf: string;
  parts_3d: string;
  cad: string;
  bom: string;
  image: string;
  steps: string;
  specs: string;
  framework: string;
}

export type CardErrors = Partial<Record<keyof CardInput, string>>;

const FREE_KEY = /^[a-z][a-z0-9_]{0,39}$/;

export const cardFields: Array<keyof CardInput> = [
  "name",
  "summary",
  "category",
  "difficulty",
  "hardware_license",
  "software_license",
  "build_time_hours",
  "print_time_hours",
  "tools",
  "cost_amount",
  "cost_currency",
  "urdf",
  "parts_3d",
  "cad",
  "bom",
  "image",
  "steps",
  "specs",
  "framework",
];

export function cardInputFrom(form: FormData): CardInput {
  const entries = cardFields.map((f) => {
    const value = form.get(f);
    return [f, typeof value === "string" ? value.slice(0, 5000) : ""];
  });
  return Object.fromEntries(entries) as CardInput;
}

/** The form's starting values, from the draft. */
export function cardInputOf(draft: Draft): CardInput {
  return {
    name: draft.name ?? "",
    summary: draft.summary ?? "",
    category: draft.category ?? "",
    difficulty: draft.difficulty ?? "",
    hardware_license: draft.license?.hardware ?? "",
    software_license: draft.license?.software ?? "",
    build_time_hours: draft.build_time_hours?.toString() ?? "",
    print_time_hours: draft.print_time_hours?.toString() ?? "",
    tools: (draft.tools ?? []).join(", "),
    cost_amount: draft.estimated_cost?.amount.toString() ?? "",
    cost_currency: draft.estimated_cost?.currency ?? "",
    urdf: draft.files?.urdf ?? "",
    parts_3d: draft.files?.parts_3d ?? "",
    cad: draft.files?.cad ?? "",
    bom: draft.files?.bom ?? "",
    image: draft.files?.images?.[0] ?? "",
    steps: (draft.build_steps ?? [])
      .map((s) => {
        const link = s.doc ?? s.url ?? "";
        const hours = s.hours !== undefined ? String(s.hours) : "";
        // "Title | link" when there are no hours, unless the link starts
        // with a digit (it would read as hours).
        const parts =
          hours || /^\d/.test(link) ? [s.title, hours, link] : [s.title, link];
        return parts.join(" | ").replace(/( \| )+$/, "");
      })
      .join("\n"),
    specs: Object.entries(draft.specs ?? {})
      .map(([k, v]) => `${k}: ${v}`)
      .join("\n"),
    framework: draft.software?.framework ?? "",
  };
}

/** One choice of a file field: what detection found, or another. */
export interface FileChoice {
  value: string;
  label: string;
  /** Not what detection found: choosing it reads the repository again. */
  other?: true;
}

export type FileField = "urdf" | "parts_3d" | "cad" | "bom" | "image";

const fileCount = (n: number) => `${n} file${n === 1 ? "" : "s"}`;
const plain = (paths: string[]): FileChoice[] =>
  paths.map((p) => ({ value: p, label: p }));

/**
 * Choices offered for each file field, from the analysis only: what
 * detection found first, then (item 15, the forum, 2026-11-04) every other
 * URDF, print folder and CAD folder of the repository, description and
 * simulation folders included (analysis.options; absent before).
 */
export function fileChoices(
  analysis: Analysis,
): Record<FileField, FileChoice[]> {
  const options = analysis.options;
  const read = new Set(analysis.urdfs.map((u) => u.path));
  const urdf: FileChoice[] = [
    ...analysis.urdfs
      .filter((u) => !u.error)
      .map((u) => ({ value: u.path, label: `${u.path} (${u.meshes} meshes)` })),
    ...(options?.urdfs ?? [])
      .filter((p) => !read.has(p))
      .map((p): FileChoice => ({ value: p, label: p, other: true })),
  ];
  const found = analysis.found.partsFolders.filter((f) => f.path);
  const parts: FileChoice[] = [
    ...found.map((f) => ({
      value: `${f.path}/`,
      label: `${f.path}/ (${fileCount(f.count)})`,
    })),
    ...(options?.printFolders ?? [])
      .filter((f) => !found.some((g) => g.path === f.path))
      .map((f): FileChoice => ({
        value: `${f.path}/`,
        label: `${f.path}/ (${fileCount(f.count)})`,
        other: true,
      })),
  ];
  // Absent in partial analyses (tests): no CAD found.
  const cad = analysis.found.cad ?? { path: "", count: 0 };
  const cadFound = cad.count > 0 && cad.path ? [cad] : [];
  const cadChoices: FileChoice[] = [
    ...cadFound.map((f) => ({
      value: `${f.path}/`,
      label: `${f.path}/ (${fileCount(f.count)})`,
    })),
    ...(options?.cadFolders ?? [])
      .filter((f) => f.path !== cad.path || cadFound.length === 0)
      .map((f): FileChoice => ({
        value: `${f.path}/`,
        label: `${f.path}/ (${fileCount(f.count)})`,
        other: true,
      })),
  ];
  return {
    urdf,
    parts_3d: parts,
    cad: cadChoices,
    bom: plain([
      ...new Set([
        ...(analysis.bom ? [analysis.bom.path] : []),
        ...analysis.found.bomCandidates,
      ]),
    ]),
    image: plain(analysis.found.images),
  };
}

/**
 * The files the person chose that the analysis did not read (item 15):
 * a URDF it never opened, a print or CAD folder other than the ones it
 * found. Null when it read them all; else every file choice of the card,
 * for a second reading that keeps the card.
 */
export function rereadFor(
  analysis: Analysis,
  chosen: NonNullable<Draft["files"]>,
): ChosenFiles | null {
  const folder = (p: string | undefined) => p?.replace(/\/$/, "") || undefined;
  const listed = analysis.options;
  const urdf = chosen.urdf || undefined;
  const parts = folder(chosen.parts_3d);
  const cad = folder(chosen.cad);
  const read = {
    urdf: !!urdf && analysis.urdfs.some((u) => u.path === urdf),
    parts: !!parts && analysis.found.partsFolders.some((f) => f.path === parts),
    cad:
      !!cad &&
      (analysis.found.cad?.count ?? 0) > 0 &&
      analysis.found.cad.path === cad,
  };
  // Only what the repository's listing holds is read again: a path the
  // card keeps from a robot.yaml (not listed) stays as it is, untouched.
  const isListed = {
    urdf: !!urdf && !!listed?.urdfs.includes(urdf),
    parts: !!parts && !!listed?.printFolders.some((f) => f.path === parts),
    cad: !!cad && !!listed?.cadFolders.some((f) => f.path === cad),
  };
  const unread =
    (isListed.urdf && !read.urdf) ||
    (isListed.parts && !read.parts) ||
    (isListed.cad && !read.cad);
  if (!unread) return null;
  return {
    ...((read.urdf || isListed.urdf) && { urdf }),
    ...((read.parts || isListed.parts) && { parts }),
    ...((read.cad || isListed.cad) && { cad }),
  };
}

/**
 * The card's file fields after a second reading: the URDF chosen when it
 * can be shown, the folders chosen when they hold files; else left out,
 * and the card's page says why (files-found.tsx).
 */
export function withChosenFiles(
  draft: Draft,
  analysis: Analysis,
  chosen: ChosenFiles,
): Draft {
  const files = { ...(draft.files ?? {}) };
  if (chosen.urdf) {
    const urdf = analysis.urdfs.find((u) => u.path === chosen.urdf);
    if (urdf && !urdf.error) files.urdf = urdf.path;
    else delete files.urdf;
  }
  if (chosen.parts) {
    if (analysis.found.partsFolders.some((f) => f.path === chosen.parts))
      files.parts_3d = `${chosen.parts}/`;
    else delete files.parts_3d;
  }
  if (chosen.cad) {
    if (
      (analysis.found.cad?.count ?? 0) > 0 &&
      analysis.found.cad.path === chosen.cad
    )
      files.cad = `${chosen.cad}/`;
    else delete files.cad;
  }
  return { ...draft, files };
}

const number = (raw: string): number | null | "invalid" => {
  const t = raw.trim().replace(",", ".");
  if (!t) return null;
  const n = Number(t);
  return Number.isFinite(n) && n >= 0 && n < 1e7 ? n : "invalid";
};

const canonical = (expression: string): string | null => {
  const node = expression.trim() ? parseSpdx(expression.trim()) : null;
  return node ? formatSpdx(node) : null;
};

export function applyCard(options: {
  draft: Draft;
  input: CardInput;
  kind: ImportKind;
  analysis: Analysis;
  aiFields: string[];
  /** Robotheca's own suggestions list a project without a license as NONE. */
  allowNoLicense?: boolean;
}): { draft: Draft; errors: CardErrors; aiFields: string[] } {
  const { input, kind, analysis } = options;
  const before = options.draft;
  const errors: CardErrors = {};
  const draft: Draft = { ...before };

  const name = input.name.replace(/\s+/g, " ").trim();
  if (!name) errors.name = "Give the robot a name.";
  else if (name.length > 80) errors.name = "At most 80 characters.";
  draft.name = name;

  const summary = input.summary.replace(/\s+/g, " ").trim();
  if (!summary)
    errors.summary = "Say in one sentence what the robot is and does.";
  else if (summary.length > 200) errors.summary = "At most 200 characters.";
  draft.summary = summary;

  if (CATEGORIES.includes(input.category as RobotYaml["category"])) {
    draft.category = input.category as RobotYaml["category"];
  } else errors.category = "Choose a category.";
  if (DIFFICULTIES.includes(input.difficulty as RobotYaml["difficulty"])) {
    draft.difficulty = input.difficulty as RobotYaml["difficulty"];
  } else errors.difficulty = "Choose a level.";

  if (kind === "OWNER") {
    const hardware = canonical(input.hardware_license);
    const software = canonical(input.software_license);
    if (!hardware) {
      errors.hardware_license = input.hardware_license.trim()
        ? "Not a valid SPDX license expression."
        : "Choose the license of the hardware designs.";
    }
    if (!software) {
      errors.software_license = input.software_license.trim()
        ? "Not a valid SPDX license expression."
        : "Choose the license of the software.";
    }
    draft.license = { hardware: hardware ?? "", software: software ?? "" };
  } else {
    // Suggestions: only what the license files say; for Robotheca's own,
    // no license file at all means "No license" (NONE), as when it was read.
    draft.license =
      options.allowNoLicense && hasNoLicense(analysis)
        ? { hardware: "NONE", software: "NONE" }
        : {
            hardware: analysis.licenses.hardware?.expression ?? "",
            software: analysis.licenses.software?.expression ?? "",
          };
  }

  for (const field of ["build_time_hours", "print_time_hours"] as const) {
    const n = number(input[field]);
    if (n === "invalid")
      errors[field] = "A number of hours, or leave it empty.";
    else if (n === null) delete draft[field];
    else draft[field] = n;
  }

  const tools = input.tools
    .split(/[,\n]/)
    .map((t) => t.trim())
    .filter(Boolean);
  if (tools.length > 12 || tools.some((t) => t.length > 40)) {
    errors.tools = "At most 12 tools of 40 characters each.";
  }
  if (tools.length) draft.tools = [...new Set(tools)];
  else delete draft.tools;

  const amount = number(input.cost_amount);
  const currency = input.cost_currency.trim().toUpperCase();
  if (amount === "invalid") errors.cost_amount = "A number, or leave it empty.";
  else if (amount === null && !currency) delete draft.estimated_cost;
  else if (amount === null)
    errors.cost_amount = "Give the amount, or clear the currency.";
  else if (!/^[A-Z]{3}$/.test(currency))
    errors.cost_currency = "A three-letter currency code, like EUR or USD.";
  else {
    // robotheca.yaml 1.0's amount_max and note have no box on the card:
    // kept while the cost is the file's, dropped once the creator changes it.
    const file = before.estimated_cost;
    draft.estimated_cost =
      file?.amount === amount && file.currency === currency
        ? file
        : { amount, currency };
  }

  const choices = fileChoices(analysis);
  const files = { ...(draft.files ?? {}) };
  const pick = (
    field: "urdf" | "parts_3d" | "cad" | "bom",
    options: FileChoice[],
  ) => {
    const value = input[field].trim();
    if (!value) delete files[field];
    // The card's own value stays even when detection does not list it (a
    // robot.yaml's path, item 22.14's review, 2026-11-04).
    else if (
      options.some((o) => o.value === value) ||
      value === before.files?.[field]
    )
      files[field] = value;
    else errors[field] = "Choose one of the files found.";
  };
  pick("urdf", choices.urdf);
  pick("parts_3d", choices.parts_3d);
  pick("cad", choices.cad);
  pick("bom", choices.bom);
  const image = input.image.trim();
  if (!image) delete files.images;
  else if (
    choices.image.some((o) => o.value === image) ||
    image === before.files?.images?.[0]
  )
    files.images = [image, ...(before.files?.images ?? []).slice(1)].filter(
      (p, i, all) => all.indexOf(p) === i,
    );
  else errors.image = "Choose one of the images found.";
  draft.files = files;

  const steps = input.steps
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      // Title | hours | link, where hours and link are optional and the link
      // is a file in the repository or a web page (docs site, video).
      const parts = line.split("|").map((p) => p.trim());
      const title = parts[0];
      let hoursText = parts[1] ?? "";
      let link = parts[2] ?? "";
      if (!link && /^(https?:\/\/|[^\d\s])/i.test(hoursText)) {
        link = hoursText;
        hoursText = "";
      }
      const h = hoursText ? number(hoursText) : null;
      const isUrl = /^https?:\/\//i.test(link);
      const badLink = link
        ? isUrl
          ? !URL.canParse(link)
          : !isSafeRepoPath(link)
        : false;
      return {
        title,
        ...(typeof h === "number" ? { hours: h } : {}),
        ...(link && !badLink ? (isUrl ? { url: link } : { doc: link }) : {}),
        invalid:
          !title ||
          h === "invalid" ||
          title.length > 80 ||
          badLink ||
          parts.length > 3,
      };
    });
  if (steps.length > 30 || steps.some((s) => s.invalid)) {
    errors.steps =
      "One step per line, at most 30, written as: Title | hours | link. Hours and link are optional; the link is a file in the repository (docs/assembly.md) or a web page (https://…).";
  }
  if (steps.length) draft.build_steps = steps.map(({ invalid: _i, ...s }) => s);
  else delete draft.build_steps;

  const specs: Record<string, string | number | boolean> = {};
  for (const line of input.specs
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)) {
    const at = line.indexOf(":");
    const key = at > 0 ? line.slice(0, at).trim() : "";
    const raw = at > 0 ? line.slice(at + 1).trim() : "";
    if (!FREE_KEY.test(key) || !raw || raw.length > 80) {
      errors.specs = "One per line, written as: reach_mm: 400 (lowercase key).";
      continue;
    }
    const n = number(raw);
    specs[key] = typeof n === "number" ? n : raw;
  }
  if (Object.keys(specs).length) draft.specs = specs;
  else delete draft.specs;

  const framework = input.framework.trim().toLowerCase();
  const software = { ...(draft.software ?? {}) };
  if (!framework) delete software.framework;
  else if (/^[a-z0-9][a-z0-9 ._+-]{0,29}$/.test(framework))
    software.framework = framework;
  else errors.framework = "A short name, like lerobot or ros2.";
  if (Object.keys(software).length) draft.software = software;
  else delete draft.software;

  // A field the user changed is theirs now: no longer "Please check".
  const same = (a: unknown, b: unknown) =>
    JSON.stringify(a) === JSON.stringify(b);
  const aiFields = options.aiFields.filter((field) => {
    const key = field as keyof Draft;
    return same(before[key], draft[key]);
  });

  return { draft, errors, aiFields };
}
